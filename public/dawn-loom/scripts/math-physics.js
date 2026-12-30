(function (root, factory) {
  let musicDep = null;
  if (typeof module === 'object' && module.exports) {
    musicDep = require('./music-theory.js');
  } else if (root && root.DawnMusic) {
    musicDep = root.DawnMusic;
  }
  const api = factory(musicDep);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.DawnPhysics = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (DawnMusic) {
  'use strict';

  const WORLD_WIDTH = 1200;
  const WORLD_HEIGHT = 720;
  const MAX_MARBLES = 48;
  const MAX_SPEED = 1100;
  const GRAVITY_BASE = 520;
  const MARBLE_RADIUS = 7.5;
  const CHIME_HALF_THICKNESS = 4.5;
  const GATE_HALF_THICKNESS = 4.5;
  const TRAIL_LENGTH = 16;

  function clamp(val, min, max) {
    return val < min ? min : val > max ? max : val;
  }

  function segmentLength(el) {
    const dx = el.x2 - el.x1;
    const dy = el.y2 - el.y1;
    return Math.hypot(dx, dy);
  }

  function computeChimeMidi(chime, scaleId, music) {
    if (chime && typeof chime.fixedMidi === 'number' && Number.isFinite(chime.fixedMidi)) {
      return clamp(Math.round(chime.fixedMidi), 24, 108);
    }
    const m = music || DawnMusic;
    const len = segmentLength(chime);
    if (!m || typeof m.lengthToMidi !== 'function') {
      return 60;
    }
    return m.lengthToMidi(len, scaleId, undefined, chime.pitchOffset || 0);
  }

  function gateEndpoints(gate) {
    const angle = gate.state === 1 ? gate.angleB : gate.angleA;
    const len = gate.radius || 34;
    const dx = Math.cos(angle) * len;
    const dy = Math.sin(angle) * len;
    return {
      x1: gate.x - dx,
      y1: gate.y - dy,
      x2: gate.x + dx,
      y2: gate.y + dy,
      angle,
    };
  }

  function closestPointOnSegment(px, py, x1, y1, x2, y2) {
    const vx = x2 - x1;
    const vy = y2 - y1;
    const lenSq = vx * vx + vy * vy;
    if (lenSq < 1e-9) {
      return { x: x1, y: y1, t: 0 };
    }
    const t = clamp(((px - x1) * vx + (py - y1) * vy) / lenSq, 0, 1);
    return {
      x: x1 + vx * t,
      y: y1 + vy * t,
      t,
    };
  }

  function createMarble(state, opts) {
    const id = state.nextMarbleId || 1;
    state.nextMarbleId = id + 1;
    const marble = {
      id,
      x: opts.x,
      y: opts.y,
      vx: opts.vx || 0,
      vy: opts.vy || 0,
      r: opts.r || MARBLE_RADIUS,
      color: opts.color || 'accent',
      age: 0,
      portalCooldown: 0,
      gateCooldowns: {},
      chimeCooldowns: {},
      trail: [{ x: opts.x, y: opts.y }],
    };
    state.marbles.push(marble);
    while (state.marbles.length > MAX_MARBLES) {
      state.marbles.shift();
    }
    return marble;
  }

  function getEmitterNextAngle(emitter) {
    if (Array.isArray(emitter.angles) && emitter.angles.length > 0) {
      const idx = (emitter.angleIdx || 0) % emitter.angles.length;
      const val = emitter.angles[idx];
      if (Number.isFinite(val)) return val;
    }
    return Number.isFinite(emitter.angle) ? emitter.angle : Math.PI / 2;
  }

  function getEmitterNextSpeed(emitter) {
    if (Array.isArray(emitter.speeds) && emitter.speeds.length > 0) {
      const idx = (emitter.angleIdx || 0) % emitter.speeds.length;
      const val = emitter.speeds[idx];
      if (Number.isFinite(val)) return val;
    }
    return Number.isFinite(emitter.speed) ? emitter.speed : 160;
  }

  function spawnFromEmitter(state, emitter) {
    const hasRatchet = Array.isArray(emitter.angles) && emitter.angles.length > 0;
    const angle = getEmitterNextAngle(emitter);
    const speed = getEmitterNextSpeed(emitter);
    if (hasRatchet) {
      emitter.angle = angle;
      emitter.angleIdx = ((emitter.angleIdx || 0) + 1) % emitter.angles.length;
    }
    const offset = 18;
    return createMarble(state, {
      x: emitter.x + Math.cos(angle) * offset,
      y: emitter.y + Math.sin(angle) * offset,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: emitter.color || 'accent',
    });
  }

  function reflectFromSegment(marble, x1, y1, x2, y2, halfThickness, restitution) {
    const cp = closestPointOnSegment(marble.x, marble.y, x1, y1, x2, y2);
    let dx = marble.x - cp.x;
    let dy = marble.y - cp.y;
    let dist = Math.hypot(dx, dy);
    const minDist = marble.r + halfThickness;

    if (dist >= minDist) {
      return null;
    }

    let nx = 0;
    let ny = -1;
    if (dist > 1e-6) {
      nx = dx / dist;
      ny = dy / dist;
    } else {
      const segDx = x2 - x1;
      const segDy = y2 - y1;
      const segLen = Math.hypot(segDx, segDy) || 1;
      nx = -segDy / segLen;
      ny = segDx / segLen;
      if (marble.vx * nx + marble.vy * ny > 0) {
        nx = -nx;
        ny = -ny;
      }
      dist = 0;
    }

    // Push marble cleanly out of segment
    const overlap = minDist - dist;
    marble.x += nx * (overlap + 0.35);
    marble.y += ny * (overlap + 0.35);

    const vn = marble.vx * nx + marble.vy * ny;
    if (vn < 0) {
      const bounce = -(1 + restitution) * vn;
      marble.vx += nx * bounce;
      marble.vy += ny * bounce;
      // Add slight minimum tangent stability if hitting almost dead vertically at low speed
      const speed = Math.hypot(marble.vx, marble.vy);
      if (speed > MAX_SPEED) {
        const s = MAX_SPEED / speed;
        marble.vx *= s;
        marble.vy *= s;
      }
      return {
        x: cp.x,
        y: cp.y,
        nx,
        ny,
        impactSpeed: Math.abs(vn),
        t: cp.t,
      };
    }

    return null;
  }

  function stepWorld(state, dt, config) {
    const safeDt = clamp(Number(dt) || 1 / 60, 0.0005, 0.05);
    const cfg = config || {};
    const bpm = clamp(Number(cfg.bpm) || 104, 40, 220);
    const gravityScale = Number.isFinite(cfg.gravity) ? clamp(cfg.gravity, 0, 2.5) : 1.0;
    const gravity = GRAVITY_BASE * gravityScale;
    const scaleId = cfg.scaleId || 'pentatonic';
    const music = cfg.music || DawnMusic;
    const events = [];

    if (!state.marbles) state.marbles = [];
    if (!state.elements) state.elements = [];
    if (!state.time) state.time = 0;
    if (!state.nextMarbleId) state.nextMarbleId = 1;

    state.time += safeDt;

    // 1. Advance element decay & gate cooldowns, trigger emitters
    const eighthSec = 60 / bpm / 2;
    for (const el of state.elements) {
      if (typeof el.energy === 'number' && el.energy > 0) {
        el.energy = Math.max(0, el.energy - safeDt * 2.6);
      }
      if (typeof el.phase === 'number') {
        el.phase += safeDt * 58;
      } else if (el.type === 'chime') {
        el.phase = 0;
      }
      if (el.type === 'gate' && el.cooldown > 0) {
        el.cooldown = Math.max(0, el.cooldown - safeDt);
      }

      if (el.type === 'emitter' && !cfg.disableEmitters) {
        const rateDiv = clamp(Number(el.rateDiv) || 2, 1, 8);
        const stepInterval = eighthSec * rateDiv;
        el.accum = (typeof el.accum === 'number' ? el.accum : stepInterval * 0.9) + safeDt;
        if (el.accum >= stepInterval) {
          el.accum -= stepInterval;
          const pulses = typeof el.pulses === 'number' ? el.pulses : 4;
          const steps = typeof el.steps === 'number' ? el.steps : 8;
          const pattern = music ? music.euclideanPattern(pulses, steps) : [true];
          const idx = (el.stepIdx || 0) % pattern.length;
          el.stepIdx = (idx + 1) % pattern.length;
          if (pattern[idx]) {
            const spawned = spawnFromEmitter(state, el);
            el.energy = 1;
            events.push({
              kind: 'spawn',
              elementId: el.id,
              marbleId: spawned.id,
              x: el.x,
              y: el.y,
              color: el.color || 'accent',
            });
          }
        }
      }
    }

    // Build portal lookup map
    const portalPairs = new Map();
    for (const el of state.elements) {
      if (el.type === 'portal' && el.pairId) {
        if (!portalPairs.has(el.pairId)) portalPairs.set(el.pairId, []);
        portalPairs.get(el.pairId).push(el);
      }
    }

    // 2. Sub-step physics integration & collisions
    const subSteps = 2;
    const h = safeDt / subSteps;

    for (let s = 0; s < subSteps; s += 1) {
      for (const m of state.marbles) {
        m.age += h;
        if (m.portalCooldown > 0) m.portalCooldown = Math.max(0, m.portalCooldown - h);

        if (m.gateCooldowns) {
          for (const key of Object.keys(m.gateCooldowns)) {
            m.gateCooldowns[key] -= h;
            if (m.gateCooldowns[key] <= 0) delete m.gateCooldowns[key];
          }
        }
        if (m.chimeCooldowns) {
          for (const key of Object.keys(m.chimeCooldowns)) {
            m.chimeCooldowns[key] -= h;
            if (m.chimeCooldowns[key] <= 0) delete m.chimeCooldowns[key];
          }
        }

        // Gravity
        m.vy += gravity * h;

        // Gravity wells (softened inverse-square to prevent blow-up at r -> 0)
        for (const el of state.elements) {
          if (el.type !== 'well') continue;
          const dx = el.x - m.x;
          const dy = el.y - m.y;
          const distSq = dx * dx + dy * dy;
          const dist = Math.sqrt(distSq);
          const sign = el.mode === 'repel' ? -1 : 1;
          const strength = Number.isFinite(el.strength) ? el.strength : 180000;
          const accel = (sign * strength) / (distSq + 1600);
          if (dist > 1e-4) {
            m.vx += (dx / dist) * accel * h;
            m.vy += (dy / dist) * accel * h;
          }
        }

        // Air damping (very subtle so loops stay lively; disabled in constant-speed noDrag mode)
        if (!cfg.noDrag) {
          const drag = Math.pow(0.996, h * 60);
          m.vx *= drag;
          m.vy *= drag;
        }

        // Speed clamp
        const spd = Math.hypot(m.vx, m.vy);
        if (spd > MAX_SPEED) {
          const k = MAX_SPEED / spd;
          m.vx *= k;
          m.vy *= k;
        }

        // Integrate position
        m.x += m.vx * h;
        m.y += m.vy * h;

        // Collisions
        for (const el of state.elements) {
          if (el.type === 'chime') {
            const hit = reflectFromSegment(
              m,
              el.x1,
              el.y1,
              el.x2,
              el.y2,
              CHIME_HALF_THICKNESS,
              Number.isFinite(el.restitution) ? el.restitution : 0.88
            );
            if (hit) {
              const lastCd = m.chimeCooldowns && m.chimeCooldowns[el.id];
              if (!lastCd) {
                if (m.chimeCooldowns) m.chimeCooldowns[el.id] = 0.06;
                const vel = clamp(hit.impactSpeed / 560, 0.18, 1);
                el.energy = Math.max(el.energy || 0, Math.max(0.55, vel));
                el.phase = 0;
                const midi = computeChimeMidi(el, scaleId, music);
                events.push({
                  kind: 'chime',
                  elementId: el.id,
                  marbleId: m.id,
                  midi,
                  velocity: Number(vel.toFixed(3)),
                  voice: el.voice || 'marimba',
                  x: hit.x,
                  y: hit.y,
                  color: m.color,
                });
              }
            }
          } else if (el.type === 'bumper') {
            const radius = el.radius || 22;
            const dx = m.x - el.x;
            const dy = m.y - el.y;
            const dist = Math.hypot(dx, dy);
            const minDist = m.r + radius;
            if (dist < minDist) {
              const nx = dist > 1e-5 ? dx / dist : 0;
              const ny = dist > 1e-5 ? dy / dist : -1;
              m.x = el.x + nx * (minDist + 0.5);
              m.y = el.y + ny * (minDist + 0.5);
              const vn = m.vx * nx + m.vy * ny;
              const boost = Number.isFinite(el.boost) ? el.boost : 1.18;
              if (vn < 0) {
                const targetSpeed = clamp(Math.max(Math.abs(vn) * boost, 220), 220, MAX_SPEED);
                const tx = -ny;
                const ty = nx;
                const vt = m.vx * tx + m.vy * ty;
                m.vx = nx * targetSpeed + tx * vt * 0.92;
                m.vy = ny * targetSpeed + ty * vt * 0.92;
                el.energy = 1;
                events.push({
                  kind: 'bumper',
                  elementId: el.id,
                  marbleId: m.id,
                  sound: el.sound || 'wood',
                  velocity: Number(clamp(Math.abs(vn) / 480, 0.25, 1).toFixed(3)),
                  x: el.x + nx * radius,
                  y: el.y + ny * radius,
                });
              }
            }
          } else if (el.type === 'gate') {
            if (m.gateCooldowns && m.gateCooldowns[el.id] > 0) continue;
            const ep = gateEndpoints(el);
            const hit = reflectFromSegment(m, ep.x1, ep.y1, ep.x2, ep.y2, GATE_HALF_THICKNESS, 0.85);
            if (hit) {
              const blocked = el.cooldown > 0;
              if (!blocked) {
                el.state = el.state === 1 ? 0 : 1;
                el.cooldown = 0.08;
                el.energy = 1;
                if (m.gateCooldowns) m.gateCooldowns[el.id] = 0.14;
                events.push({
                  kind: 'gate',
                  elementId: el.id,
                  marbleId: m.id,
                  state: el.state,
                  x: el.x,
                  y: el.y,
                });
              }
            }
          } else if (el.type === 'portal') {
            if (m.portalCooldown > 0 || !el.pairId) continue;
            const radius = el.radius || 24;
            const dx = m.x - el.x;
            const dy = m.y - el.y;
            if (dx * dx + dy * dy <= (radius + m.r * 0.5) * (radius + m.r * 0.5)) {
              const siblings = portalPairs.get(el.pairId) || [];
              const dest = siblings.find((p) => p.id !== el.id);
              if (dest) {
                const spdIn = Math.max(150, Math.hypot(m.vx, m.vy));
                const exitAngle = Number.isFinite(dest.exitAngle) ? dest.exitAngle : Math.PI / 2;
                const exitDist = (dest.radius || 24) + m.r + 4;
                m.x = dest.x + Math.cos(exitAngle) * exitDist;
                m.y = dest.y + Math.sin(exitAngle) * exitDist;
                m.vx = Math.cos(exitAngle) * spdIn;
                m.vy = Math.sin(exitAngle) * spdIn;
                m.portalCooldown = 0.35;
                m.trail = [{ x: m.x, y: m.y }];
                el.energy = 1;
                dest.energy = 1;
                events.push({
                  kind: 'portal',
                  fromId: el.id,
                  toId: dest.id,
                  marbleId: m.id,
                  x: dest.x,
                  y: dest.y,
                });
              }
            }
          }
        }
      }
    }

    // 3. Record trails & cull out-of-bounds marbles
    const kept = [];
    for (const m of state.marbles) {
      if (!Number.isFinite(m.x) || !Number.isFinite(m.y) || !Number.isFinite(m.vx) || !Number.isFinite(m.vy)) {
        continue;
      }
      if (m.y > WORLD_HEIGHT + 100 || m.y < -220 || m.x < -120 || m.x > WORLD_WIDTH + 120) {
        continue;
      }
      if (!m.trail) m.trail = [];
      m.trail.push({ x: m.x, y: m.y });
      if (m.trail.length > TRAIL_LENGTH) {
        m.trail.shift();
      }
      kept.push(m);
    }
    state.marbles = kept;

    return { events };
  }

  /**
   * Predicts ghost marble paths and beat-marker dots from an emitter (or all emitters)
   * without mutating the live world. Useful for live trajectory & beat-grid previews.
   */
  function predictTrajectories(elements, config, opts) {
    const cfg = config || {};
    const options = opts || {};
    const bpm = clamp(Number(cfg.bpm) || 100, 40, 220);
    const durationSec = clamp(Number(options.durationSec) || 2.2, 0.4, 5.0);
    const eighthSec = 60 / bpm / 2;
    const dt = 1 / 60;
    const steps = Math.round(durationSec / dt);

    const targets = options.emitterId
      ? elements.filter((e) => e.type === 'emitter' && e.id === options.emitterId)
      : elements.filter((e) => e.type === 'emitter');

    const paths = [];
    for (const em of targets) {
      const hasRatchet = Array.isArray(em.angles) && em.angles.length > 0;
      const spokeCount = hasRatchet ? Math.min(em.angles.length, options.maxSpokes || 8) : 1;
      const startIdx = hasRatchet ? (em.angleIdx || 0) % em.angles.length : 0;

      for (let k = 0; k < spokeCount; k += 1) {
        const idx = hasRatchet ? (startIdx + k) % em.angles.length : 0;
        const angle = hasRatchet && Number.isFinite(em.angles[idx])
          ? em.angles[idx]
          : (Number.isFinite(em.angle) ? em.angle : Math.PI / 2);
        const speed = Array.isArray(em.speeds) && Number.isFinite(em.speeds[idx])
          ? em.speeds[idx]
          : (Number.isFinite(em.speed) ? em.speed : 160);

        const simWorld = {
          elements: JSON.parse(JSON.stringify(elements)),
          marbles: [],
          time: 0,
          nextMarbleId: 1,
        };
        const offset = 18;
        createMarble(simWorld, {
          x: em.x + Math.cos(angle) * offset,
          y: em.y + Math.sin(angle) * offset,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: em.color || 'accent',
        });

        const points = [{ x: simWorld.marbles[0].x, y: simWorld.marbles[0].y, t: 0 }];
        const beats = [];
        const hits = [];
        let nextBeatIdx = 1;

        for (let i = 0; i < steps; i += 1) {
          const res = stepWorld(simWorld, dt, {
            bpm,
            gravity: cfg.gravity,
            scaleId: cfg.scaleId,
            noDrag: cfg.noDrag,
            music: cfg.music || DawnMusic,
            disableEmitters: true,
          });
          for (const ev of res.events) {
            if (ev.kind === 'chime' || ev.kind === 'bumper') {
              hits.push({ x: ev.x, y: ev.y, t: simWorld.time, kind: ev.kind });
            }
          }
          if (simWorld.marbles.length === 0) break;
          const m = simWorld.marbles[0];
          if (i % 2 === 1) {
            points.push({ x: m.x, y: m.y, t: simWorld.time });
          }
          while (simWorld.time >= nextBeatIdx * eighthSec - dt * 0.5) {
            beats.push({
              x: m.x,
              y: m.y,
              t: simWorld.time,
              major: nextBeatIdx % 2 === 0,
              index: nextBeatIdx,
            });
            nextBeatIdx += 1;
          }
        }

        paths.push({
          emitterId: em.id,
          color: em.color || 'accent',
          primary: k === 0,
          points,
          beats,
          hits,
        });
      }
    }
    return paths;
  }

  return {
    WORLD_WIDTH,
    WORLD_HEIGHT,
    MAX_MARBLES,
    MAX_SPEED,
    GRAVITY_BASE,
    MARBLE_RADIUS,
    segmentLength,
    computeChimeMidi,
    gateEndpoints,
    getEmitterNextAngle,
    getEmitterNextSpeed,
    createMarble,
    spawnFromEmitter,
    stepWorld,
    predictTrajectories,
  };
});
