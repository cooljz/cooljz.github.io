#!/usr/bin/env node
/**
 * dawn-loom Score-to-Physics Compiler
 *
 * Compiles a pure musical score JSON (tracks -> bars -> "Note@Beat:Voice")
 * into a 100% verified dawn-loom physics scene using:
 *   - Ratchet multi-angle emitters (`angles`, `speeds`)
 *   - Pitch-locked compact chimes (`fixedMidi`, supporting full chromatic notes)
 *   - Constant-speed zero-gravity beat-ruler kinematics (`gravity: 0, noDrag: true`)
 *
 * Usage:
 *   node scripts/compose-loom.mjs <score.json> [--out scene.json] [--wav preview.wav] [--duration 42]
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRIPTS_DIR = path.resolve(__dirname, '../public/dawn-loom/scripts');

const moduleCache = new Map();
function loadDawnModule(filename) {
  const filePath = path.resolve(SCRIPTS_DIR, filename);
  if (moduleCache.has(filePath)) return moduleCache.get(filePath);
  const code = fs.readFileSync(filePath, 'utf8');
  const mod = { exports: {} };
  const localRequire = (spec) => loadDawnModule(path.basename(spec));
  const wrapper = vm.runInThisContext(
    `(function(exports, require, module, __filename, __dirname) {\n${code}\n})`,
    { filename: filePath }
  );
  wrapper(mod.exports, localRequire, mod, filePath, path.dirname(filePath));
  moduleCache.set(filePath, mod.exports);
  return mod.exports;
}

const Music = loadDawnModule('music-theory.js');
const Physics = loadDawnModule('math-physics.js');
const Presets = loadDawnModule('presets.js');

const NOTE_SEMITONES = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5,
  'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
};

export function noteNameToMidi(name) {
  const m = /^([A-G][#b]?)(-?\d)$/.exec(String(name).trim());
  if (!m) throw new Error(`Invalid note name: "${name}"`);
  const semi = NOTE_SEMITONES[m[1]];
  const oct = Number(m[2]);
  return (oct + 1) * 12 + semi;
}

/**
 * Parse shorthand note entry:
 *   "F#5@0.5:bell" -> { kind: 'chime', midi: 78, note: 'F#5', beat: 0.5, voice: 'bell' }
 *   "kick@0:bumper" -> { kind: 'bumper', sound: 'kick', beat: 0 }
 * Or structured object { note, beat, voice } / { sound, beat }.
 */
function parseNoteEntry(entry, defaultVoice = 'rhodes') {
  if (typeof entry === 'string') {
    const m = /^([^@]+)@([0-9.]+)(?::([a-z]+))?$/i.exec(entry.trim());
    if (!m) throw new Error(`Invalid note shorthand: "${entry}" (expected "Note@Beat:Voice")`);
    const head = m[1].trim();
    const beat = Number(m[2]);
    const tail = (m[3] || defaultVoice).toLowerCase();
    if (tail === 'bumper' || ['kick', 'wood', 'rim'].includes(head.toLowerCase())) {
      const sound = ['kick', 'wood', 'rim'].includes(head.toLowerCase()) ? head.toLowerCase() : 'wood';
      return { kind: 'bumper', sound, beat };
    }
    return {
      kind: 'chime',
      note: head,
      midi: noteNameToMidi(head),
      beat,
      voice: ['marimba', 'bell', 'rhodes', 'pluck'].includes(tail) ? tail : defaultVoice,
    };
  }
  if (entry.sound || entry.kind === 'bumper') {
    return { kind: 'bumper', sound: entry.sound || 'wood', beat: Number(entry.beat) || 0 };
  }
  return {
    kind: 'chime',
    note: entry.note,
    midi: Number.isFinite(entry.midi) ? entry.midi : noteNameToMidi(entry.note),
    beat: Number(entry.beat) || 0,
    voice: entry.voice || defaultVoice,
  };
}

function distPointToSeg(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const lenSq = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / lenSq));
  return Math.hypot(px - (x1 + vx * t), py - (y1 + vy * t));
}

function segsTooClose(ax1, ay1, ax2, ay2, bx1, by1, bx2, by2, minDist) {
  // Sample 9 points on each segment for fast conservative clearance check
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8;
    if (distPointToSeg(ax1 + (ax2 - ax1) * t, ay1 + (ay2 - ay1) * t, bx1, by1, bx2, by2) < minDist) {
      return true;
    }
    if (distPointToSeg(bx1 + (bx2 - bx1) * t, by1 + (by2 - by1) * t, ax1, ay1, ax2, ay2) < minDist) {
      return true;
    }
  }
  return false;
}

/**
 * Given incoming unit velocity (ux, uy) and desired outgoing unit velocity (ox, oy),
 * returns the chime segment endpoints centered at contact point (cx, cy) that reflect
 * incoming -> outgoing cleanly with restitution = 1.0 (exact elastic mirror!).
 */
function buildMirrorChime(id, cx, cy, ux, uy, ox, oy, len, midi, voice) {
  // For elastic reflection (r=1): o = u - 2(u·n)n => n is parallel to (o - u)!
  let nx = ox - ux;
  let ny = oy - uy;
  const nLen = Math.hypot(nx, ny);
  if (nLen < 1e-4) return null;
  nx /= nLen;
  ny /= nLen;
  // Ensure normal opposes incoming velocity (u · n < 0)
  if (ux * nx + uy * ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  // Tangent perpendicular to normal
  const tx = -ny;
  const ty = nx;
  // Offset chime center behind marble center by MARBLE_RADIUS + CHIME_HALF_THICKNESS (12px)
  const offset = Physics.MARBLE_RADIUS + 4.5 - 0.15;
  const px = cx - nx * offset;
  const py = cy - ny * offset;
  return {
    id,
    type: 'chime',
    x1: Math.round((px - tx * (len / 2)) * 10) / 10,
    y1: Math.round((py - ty * (len / 2)) * 10) / 10,
    x2: Math.round((px + tx * (len / 2)) * 10) / 10,
    y2: Math.round((py + ty * (len / 2)) * 10) / 10,
    voice,
    restitution: 1.0,
    pitchOffset: 0,
    fixedMidi: midi,
    energy: 0,
    phase: 0,
  };
}

function buildMirrorBumper(id, cx, cy, ux, uy, ox, oy, sound) {
  // Bumper reflects along normal n pointing from bumper center to marble center;
  // with boost=1.0 and speed >= 220, normal component reverses cleanly!
  let nx = ox - ux;
  let ny = oy - uy;
  const nLen = Math.hypot(nx, ny);
  if (nLen < 1e-4) return null;
  nx /= nLen;
  ny /= nLen;
  if (ux * nx + uy * ny > 0) {
    nx = -nx;
    ny = -ny;
  }
  const radius = 16;
  const offset = Physics.MARBLE_RADIUS + radius - 0.15;
  return {
    id,
    type: 'bumper',
    x: Math.round((cx - nx * offset) * 10) / 10,
    y: Math.round((cy - ny * offset) * 10) / 10,
    radius,
    boost: 1.0,
    sound,
    energy: 0,
  };
}

/**
 * Check if a candidate chime/bumper collides with any existing element or any prior trajectory ray.
 */
function hasClearance(el, existingEls, priorRays, minClearance = 21) {
  const inBounds = (x, y) => x >= 24 && x <= Physics.WORLD_WIDTH - 24 && y >= 24 && y <= Physics.WORLD_HEIGHT - 24;
  if (el.type === 'chime') {
    if (!inBounds(el.x1, el.y1) || !inBounds(el.x2, el.y2)) return false;
    for (const o of existingEls) {
      if (o.type === 'chime') {
        if (segsTooClose(el.x1, el.y1, el.x2, el.y2, o.x1, o.y1, o.x2, o.y2, minClearance)) return false;
      } else {
        const r = (o.radius || 22) + minClearance;
        if (distPointToSeg(o.x, o.y, el.x1, el.y1, el.x2, el.y2) < r) return false;
      }
    }
    for (const ray of priorRays) {
      if (segsTooClose(el.x1, el.y1, el.x2, el.y2, ray.x1, ray.y1, ray.x2, ray.y2, 13.5)) return false;
    }
    return true;
  }
  if (el.type === 'bumper') {
    if (!inBounds(el.x, el.y)) return false;
    for (const o of existingEls) {
      if (o.type === 'chime') {
        if (distPointToSeg(el.x, el.y, o.x1, o.y1, o.x2, o.y2) < el.radius + minClearance) return false;
      } else {
        if (Math.hypot(el.x - o.x, el.y - o.y) < el.radius + (o.radius || 22) + minClearance) return false;
      }
    }
    for (const ray of priorRays) {
      if (distPointToSeg(el.x, el.y, ray.x1, ray.y1, ray.x2, ray.y2) < el.radius + 12) return false;
    }
    return true;
  }
  return true;
}

/**
 * Compile a pure musical score into a verified dawn-loom scene!
 */
export function compileScore(score) {
  const bpm = Number(score.bpm) || 96;
  const beatsPerBar = Number(score.beatsPerBar) || 4;
  const beatSec = 60 / bpm;
  const eighthSec = beatSec / 2;
  const barSec = beatsPerBar * beatSec;

  // Choose emitter rateDiv & steps so stepInterval * steps === barSec EXACTLY!
  // stepInterval = eighthSec * rateDiv, marble fires every `steps` steps (pulses = 1).
  // So rateDiv * steps = beatsPerBar * 2 (number of eighth notes per bar!).
  const eighthsPerBar = Math.round(beatsPerBar * 2);
  let rateDiv = 2;
  let steps = Math.max(1, Math.round(eighthsPerBar / 2));
  if (eighthsPerBar <= 8) {
    rateDiv = eighthsPerBar;
    steps = 1;
  } else {
    // e.g. 6/8 or 12/8 -> factor nicely
    for (let d = 8; d >= 1; d -= 1) {
      if (eighthsPerBar % d === 0 && eighthsPerBar / d <= 16) {
        rateDiv = d;
        steps = eighthsPerBar / d;
        break;
      }
    }
  }
  const stepInterval = eighthSec * rateDiv;
  // Synced startup accum: fires first marble cleanly at t = 0.25s without burst bug!
  const initAccum = Math.max(0, Math.round((stepInterval - 0.25) * 1000) / 1000);

  // Common lead-in time from emitter spawn to Beat 0 (so all tracks lock to the exact same Beat 0!)
  const leadSec = Number(score.leadSec) || 0.36;
  const defaultSpeed = Number(score.speed) || 260;

  const emitters = [];
  const placedElements = [];
  const allRays = []; // Track every marble's trajectory segments so NO chime ever blocks another bar!

  // Pre-build emitters list first so clearance checks avoid emitter hubs
  for (const tr of score.tracks) {
    emitters.push({
      id: `em-${tr.id}`,
      type: 'emitter',
      x: tr.emitter.x,
      y: tr.emitter.y,
      angle: Math.PI / 2,
      speed: tr.speed || defaultSpeed,
      rateDiv,
      pulses: 1,
      steps,
      color: tr.color || 'accent',
      stepIdx: 0,
      accum: initAccum,
      angles: [],
      speeds: [],
      angleIdx: 0,
    });
  }

  const allStatic = [...emitters];

  // Solve each track bar-by-bar using analytical closed-form zero-G mirror chains!
  for (let ti = 0; ti < score.tracks.length; ti += 1) {
    const tr = score.tracks[ti];
    const em = emitters[ti];
    const nBars = tr.bars.length;
    const speed = tr.speed || defaultSpeed;
    const chimeLen = tr.chimeLen || 36;

    // Default radial fan angles centered around tr.fanCenter (default PI/2 = down) spanning tr.fanSpan
    const fanCenter = Number.isFinite(tr.fanCenter) ? tr.fanCenter : Math.PI / 2;
    const fanSpan = Number.isFinite(tr.fanSpan) ? tr.fanSpan : Math.min(2.2, Math.max(0.55, (nBars - 1) * 0.28));

    // Bounding zone for this track (keeps LH / RH visually organized & separated!)
    const zone = tr.zone || { minX: 28, maxX: 1172, minY: 28, maxY: 692 };

    // Deduplicate identical bars within the same track by reusing the exact same ratchet spoke!
    const uniqueKeys = [];
    const barKeys = tr.bars.map((rawNotes) => {
      const parsed = rawNotes
        .map((n) => parseNoteEntry(n, score.defaultVoice || 'rhodes'))
        .sort((a, b) => a.beat - b.beat);
      const key = JSON.stringify(parsed);
      if (parsed.length > 0 && !uniqueKeys.includes(key)) uniqueKeys.push(key);
      return { key, notes: parsed };
    });
    const solvedByKey = new Map();
    const nUnique = Math.max(1, uniqueKeys.length);

    for (let bi = 0; bi < nBars; bi += 1) {
      const rawNotes = tr.bars[bi];
      const { key, notes } = barKeys[bi];

      if (notes.length === 0) {
        em.angles.push(-Math.PI / 2);
        em.speeds.push(speed);
        continue;
      }

      if (solvedByKey.has(key)) {
        const prev = solvedByKey.get(key);
        em.angles.push(prev.spokeAng);
        em.speeds.push(prev.spd);
        continue;
      }

      const uIdx = uniqueKeys.indexOf(key);
      const baseAngle = nUnique === 1
        ? fanCenter
        : (fanSpan >= Math.PI * 1.95
            ? fanCenter + (Math.PI * 2 * uIdx) / nUnique
            : fanCenter - fanSpan / 2 + (fanSpan * uIdx) / (nUnique - 1));

      const angleDeltas = [0, 0.03, -0.03, 0.07, -0.07, 0.12, -0.12, 0.18, -0.18, 0.26, -0.26, 0.36, -0.36, 0.48, -0.48, 0.62, -0.62];
      const angleCandidates = angleDeltas.map((d) => baseAngle + d);
      const stagger = uIdx % 2 === 0
        ? [0.88, 1.16, 0.70, 1.38, 0.56, 1.56]
        : [1.22, 0.78, 1.44, 0.62, 1.62, 0.50];
      const speedCandidates = tr.speeds
        ? [tr.speeds[bi % tr.speeds.length]]
        : stagger.map((k) => Math.max(120, Math.min(480, Math.round(speed * k))));

      let barSolved = null;

      outer:
      for (const spd of speedCandidates) {
        for (const spokeAng of angleCandidates) {
          const sx = em.x + Math.cos(spokeAng) * 18;
          const sy = em.y + Math.sin(spokeAng) * 18;
          const t0 = leadSec + notes[0].beat * beatSec;
          const p0x = sx + Math.cos(spokeAng) * spd * t0;
          const p0y = sy + Math.sin(spokeAng) * spd * t0;

          if (p0x < zone.minX + 18 || p0x > zone.maxX - 18 || p0y < zone.minY + 18 || p0y > zone.maxY - 18) {
            continue;
          }

          // Check incoming ray (sx, sy) -> (p0x, p0y) clears all previously placed chimes!
          let inBlocked = false;
          for (const o of placedElements) {
            if (o.type === 'chime' && segsTooClose(sx, sy, p0x, p0y, o.x1, o.y1, o.x2, o.y2, 14.5)) {
              inBlocked = true;
              break;
            }
            if (o.type === 'bumper' && distPointToSeg(o.x, o.y, sx, sy, p0x, p0y) < o.radius + 10) {
              inBlocked = true;
              break;
            }
          }
          if (inBlocked) continue;

          // Recursive analytical chain builder for notes[0..notes.length-1]
          const localRays = [{ x1: sx, y1: sy, x2: p0x, y2: p0y }];
          const localEls = [];

          // Deflection turns: include tight outward zigzags (0.55..1.1) AND crisp rebounds (1.25..2.35)
          const turnChoices = [0.62, -0.62, 0.85, -0.85, 1.10, -1.10, 1.40, -1.40, 1.75, -1.75, 2.15, -2.15, 0.48, -0.48];
          const spokeUx = Math.cos(spokeAng);
          const spokeUy = Math.sin(spokeAng);
          let nodeBudget = 0;

          function buildChain(idx, cx, cy, inAng, els, rays) {
            nodeBudget += 1;
            if (nodeBudget > 1400) return null;

            const n = notes[idx];
            const isLast = idx === notes.length - 1;
            const id = `${tr.id}-b${bi + 1}-${idx}`;
            const ux = Math.cos(inAng);
            const uy = Math.sin(inAng);

            const turns = isLast
              ? [0.55, -0.55, 0.80, -0.80, 1.10, -1.10, 1.45, -1.45, 1.85, -1.85, 2.25, -2.25]
              : turnChoices;

            const orderedTurns = [];
            for (const turn of turns) {
              const outAng = inAng + turn;
              const ox = Math.cos(outAng);
              const oy = Math.sin(outAng);

              if (isLast) {
                let tExit = 1400;
                if (ox > 1e-4) tExit = Math.min(tExit, (Physics.WORLD_WIDTH + 60 - cx) / ox);
                if (ox < -1e-4) tExit = Math.min(tExit, (-60 - cx) / ox);
                if (oy > 1e-4) tExit = Math.min(tExit, (Physics.WORLD_HEIGHT + 60 - cy) / oy);
                if (oy < -1e-4) tExit = Math.min(tExit, (-60 - cy) / oy);
                const ex = cx + ox * tExit;
                const ey = cy + oy * tExit;
                // Strongly prefer exiting OUTWARD along this bar's own radial spoke (never slicing across neighbor spokes!)
                const alignSpoke = ox * spokeUx + oy * spokeUy;
                const upPenalty = fanSpan <= 3.2 && oy < -0.15 ? 900 : 0;
                orderedTurns.push({ turn, outAng, ox, oy, nx: ex, ny: ey, score: (1 - alignSpoke) * 450 + tExit * 0.25 + upPenalty });
              } else {
                const dt = (notes[idx + 1].beat - n.beat) * beatSec;
                const nx = cx + ox * spd * dt;
                const ny = cy + oy * spd * dt;
                if (nx < zone.minX + 14 || nx > zone.maxX - 14 || ny < zone.minY + 14 || ny > zone.maxY - 14) {
                  continue;
                }
                // Score by staying tightly hugged to this bar's own radial spoke (perpendicular distance from spoke ray)!
                const dxEm = nx - em.x;
                const dyEm = ny - em.y;
                const along = dxEm * spokeUx + dyEm * spokeUy;
                const perp = Math.abs(-dxEm * spokeUy + dyEm * spokeUx);
                const backPenalty = along < 55 ? 600 : 0;
                const score = perp * 2.4 + backPenalty + Math.abs(Math.abs(turn) - 0.85) * 20;
                orderedTurns.push({ turn, outAng, ox, oy, nx, ny, score });
              }
            }
            orderedTurns.sort((a, b) => a.score - b.score);

            for (const cand of orderedTurns) {
              const el = n.kind === 'bumper'
                ? buildMirrorBumper(id, cx, cy, ux, uy, cand.ox, cand.oy, n.sound)
                : buildMirrorChime(id, cx, cy, ux, uy, cand.ox, cand.oy, chimeLen, n.midi, n.voice);
              if (!el) continue;

              const prevRays = [...allRays, ...rays.slice(0, -1)];
              if (!hasClearance(el, [...allStatic, ...placedElements, ...els], prevRays, 13.8)) {
                continue;
              }
              const rStartX = cx + cand.ox * 15;
              const rStartY = cy + cand.oy * 15;
              let outBlocked = false;
              for (const o of [...placedElements, ...els]) {
                if (o.type === 'chime' && segsTooClose(rStartX, rStartY, cand.nx, cand.ny, o.x1, o.y1, o.x2, o.y2, 13.5)) {
                  outBlocked = true;
                  break;
                }
                if (o.type === 'bumper' && distPointToSeg(o.x, o.y, rStartX, rStartY, cand.nx, cand.ny) < o.radius + 9.5) {
                  outBlocked = true;
                  break;
                }
              }
              if (outBlocked) continue;

              const nextEls = [...els, el];
              const nextRays = [...rays, { x1: cx, y1: cy, x2: cand.nx, y2: cand.ny }];

              if (isLast) {
                // Exact physics micro-verification on this bar against ALL placed elements!
                const verifyEls = [...placedElements, ...nextEls];
                const w = { elements: JSON.parse(JSON.stringify(verifyEls)), marbles: [], time: 0, nextMarbleId: 1 };
                Physics.createMarble(w, { x: sx, y: sy, vx: Math.cos(spokeAng) * spd, vy: Math.sin(spokeAng) * spd, color: em.color });
                const hits = [];
                const actualRays = [];
                let prevX = sx;
                let prevY = sy;
                const maxSim = leadSec + (notes[notes.length - 1].beat + 2.0) * beatSec + 2.5;
                for (let tick = 0; tick < Math.round(maxSim * 60); tick += 1) {
                  const res = Physics.stepWorld(w, 1 / 60, { bpm, gravity: 0, noDrag: true, scaleId: score.scaleId || 'lydian', music: Music, disableEmitters: true });
                  for (const ev of res.events) {
                    if (ev.kind === 'chime' || ev.kind === 'bumper') hits.push({ ...ev, t: w.time });
                  }
                  if (w.marbles.length === 0) break;
                  const m = w.marbles[0];
                  if (tick % 4 === 3 || res.events.length > 0) {
                    actualRays.push({ x1: prevX, y1: prevY, x2: m.x, y2: m.y });
                    prevX = m.x;
                    prevY = m.y;
                  }
                }
                if (w.marbles.length !== 0) continue; // Must cleanly exit canvas!
                if (hits.length !== notes.length) continue;
                let ok = true;
                for (let j = 0; j < notes.length; j += 1) {
                  const expId = `${tr.id}-b${bi + 1}-${j}`;
                  const expT = leadSec + notes[j].beat * beatSec;
                  if (hits[j].elementId !== expId || Math.abs(hits[j].t - expT) > 0.025) {
                    ok = false;
                    break;
                  }
                  if (notes[j].kind === 'chime' && hits[j].midi !== notes[j].midi) {
                    ok = false;
                    break;
                  }
                }
                if (ok) {
                  return { els: nextEls, rays: actualRays, spokeAng, spd, hits };
                }
                continue;
              }

              const found = buildChain(idx + 1, cand.nx, cand.ny, cand.outAng, nextEls, nextRays);
              if (found) return found;
            }
            return null;
          }

          const solved = buildChain(0, p0x, p0y, spokeAng, localEls, localRays);
          if (solved) {
            barSolved = solved;
            break outer;
          }
        }
      }

      if (!barSolved) {
        throw new Error(`Failed to place track "${tr.id}" bar ${bi + 1} (${rawNotes.join(', ')}). Try widening zone or adjusting speed.`);
      }

      const roundedAng = Math.round(barSolved.spokeAng * 10000) / 10000;
      const roundedSpd = Math.round(barSolved.spd * 10) / 10;
      solvedByKey.set(key, { spokeAng: roundedAng, spd: roundedSpd });
      em.angles.push(roundedAng);
      em.speeds.push(roundedSpd);
      em.angle = em.angles[0];
      em.speed = em.speeds[0];
      placedElements.push(...barSolved.els);
      allRays.push(...barSolved.rays);
    }
  }

  const scene = {
    id: score.id || 'compiled-piece',
    name: score.name || '编译乐曲',
    subtitle: score.subtitle || `${bpm} BPM · 棘轮编织`,
    bpm,
    gravity: 0,
    noDrag: true,
    scaleId: score.scaleId || 'lydian',
    reverb: Number.isFinite(score.reverb) ? score.reverb : 0.44,
    defaultVoice: score.defaultVoice || 'rhodes',
    elements: [...emitters, ...placedElements],
  };

  // End-to-end serialized round-trip verification!
  const encoded = Presets.serializeScene(scene);
  const reloaded = Presets.deserializeScene(encoded);
  if (!reloaded) throw new Error('Serialization round-trip failed!');

  const totalBars = Math.max(...score.tracks.map((t) => t.bars.length));
  const simSec = Math.min(60, totalBars * barSec + leadSec + 2.0);
  const verifyWorld = { elements: JSON.parse(JSON.stringify(reloaded.elements)), marbles: [], time: 0, nextMarbleId: 1 };
  const allHits = [];
  const marbleOwner = new Map();
  const strayHits = [];
  for (let i = 0; i < Math.round(simSec * 60); i += 1) {
    const res = Physics.stepWorld(verifyWorld, 1 / 60, {
      bpm: reloaded.bpm,
      gravity: reloaded.gravity,
      noDrag: Boolean(reloaded.noDrag),
      scaleId: reloaded.scaleId,
      music: Music,
    });
    for (const ev of res.events) {
      if (ev.kind === 'spawn') {
        marbleOwner.set(ev.marbleId, ev.elementId.replace(/^em-/, ''));
      }
      if (ev.kind === 'chime' || ev.kind === 'bumper') {
        allHits.push({ ...ev, t: verifyWorld.time });
        const mTrack = marbleOwner.get(ev.marbleId);
        const elTrack = ev.elementId.split('-')[0];
        if (mTrack && mTrack !== elTrack) {
          strayHits.push(`${mTrack}->${ev.elementId}@${verifyWorld.time.toFixed(2)}s`);
        }
      }
    }
  }

  if (strayHits.length > 0) {
    throw new Error(`Verification failed: ${strayHits.length} cross-track stray hits: ${strayHits.slice(0, 5).join(', ')}`);
  }

  const expectedInteractive = placedElements.map((e) => e.id);
  const hitSet = new Set(allHits.map((h) => h.elementId));
  const missed = expectedInteractive.filter((id) => !hitSet.has(id));
  if (missed.length > 0) {
    throw new Error(`Verification failed: ${missed.length} elements never struck: ${missed.slice(0, 6).join(', ')}`);
  }

  return {
    scene,
    encoded,
    stats: {
      elements: scene.elements.length,
      interactiveElements: placedElements.length,
      activeElements: hitSet.size,
      totalHitsInSim: allHits.length,
      simSec: Number(simSec.toFixed(1)),
      cycleSec: Number((totalBars * barSec).toFixed(2)),
      hashLength: encoded.length,
    },
    events: allHits,
  };
}

/**
 * Faithful offline WAV renderer mirroring public/dawn-loom/scripts/audio-engine.js
 */
export function renderSceneToWav(scene, outPath, durationSec = 42) {
  const world = { elements: JSON.parse(JSON.stringify(scene.elements)), marbles: [], time: 0, nextMarbleId: 1 };
  const events = [];
  for (let i = 0; i < Math.round(durationSec * 60); i += 1) {
    const res = Physics.stepWorld(world, 1 / 60, {
      bpm: scene.bpm,
      gravity: scene.gravity,
      noDrag: Boolean(scene.noDrag),
      scaleId: scene.scaleId,
      music: Music,
    });
    for (const ev of res.events) {
      if (ev.kind === 'chime' || ev.kind === 'bumper') {
        events.push({ ...ev, t: world.time });
      }
    }
  }

  const firstT = events.length > 0 ? Math.max(0, events[0].t - 0.18) : 0;
  const SR = 44100;
  const totalLen = Math.floor((durationSec - firstT + 1.8) * SR);
  const dryL = new Float32Array(totalLen);
  const dryR = new Float32Array(totalLen);

  for (const ev of events) {
    const startT = ev.t - firstT;
    if (startT < 0) continue;
    const startIdx = Math.floor(startT * SR);
    const vel = Math.max(0.14, Math.min(1, ev.velocity || 0.6));
    const xNorm = ev.x / Physics.WORLD_WIDTH;
    const pan = Math.max(-0.65, Math.min(0.65, (xNorm - 0.5) * 1.15));
    const gainL = Math.cos(((pan + 1) * Math.PI) / 4);
    const gainR = Math.sin(((pan + 1) * Math.PI) / 4);

    if (ev.kind === 'bumper') {
      const dur = ev.sound === 'kick' ? 0.25 : 0.1;
      const nSamp = Math.min(totalLen - startIdx, Math.floor(dur * SR));
      let ph = 0;
      let bp = 0;
      for (let i = 0; i < nSamp; i += 1) {
        const t = i / SR;
        let s = 0;
        if (ev.sound === 'kick') {
          const f = 135 * Math.pow(46 / 135, Math.min(1, t / 0.14));
          ph += (2 * Math.PI * f) / SR;
          s = Math.sin(ph) * 0.26 * vel * Math.exp((-t / 0.22) * 7.5);
        } else if (ev.sound === 'rim') {
          const noise = Math.random() * 2 - 1;
          bp = bp * 0.65 + noise * 0.35;
          s = bp * 0.16 * vel * Math.exp((-t / 0.06) * 7.5);
        } else {
          const f = 760 * Math.pow(520 / 760, Math.min(1, t / 0.045));
          ph += (2 * Math.PI * f) / SR;
          const tri = (2 / Math.PI) * Math.asin(Math.sin(ph));
          s = tri * 0.18 * vel * Math.exp((-t / 0.085) * 7.5);
        }
        dryL[startIdx + i] += s * gainL * 0.85;
        dryR[startIdx + i] += s * gainR * 0.85;
      }
      continue;
    }

    const freq = Music.midiToFreq(ev.midi);
    const amp = vel * 0.24 * 0.85;
    let dur = 0.5;
    if (ev.voice === 'bell') dur = 1.4;
    else if (ev.voice === 'rhodes') dur = 1.0;
    else if (ev.voice === 'pluck') dur = 0.6;
    const nSamp = Math.min(totalLen - startIdx, Math.floor(dur * SR));

    let phase1 = 0;
    let phase2 = 0;
    let lpState = 0;

    for (let i = 0; i < nSamp; i += 1) {
      const t = i / SR;
      let sample = 0;
      if (ev.voice === 'bell') {
        const modGain = freq * 0.65 * vel * Math.pow(0.01 / Math.max(1, freq * 0.65 * vel), Math.min(1, t / 0.55));
        phase2 += (2 * Math.PI * freq * 2.756) / SR;
        const instFreq = freq + Math.sin(phase2) * (t < 0.7 ? modGain : 0);
        phase1 += (2 * Math.PI * instFreq) / SR;
        const env = t < 0.006 ? (amp * 0.72 * t) / 0.006 : amp * 0.72 * Math.exp((-t / 1.35) * 8.5);
        sample = Math.sin(phase1) * env;
      } else if (ev.voice === 'rhodes') {
        phase1 += (2 * Math.PI * freq) / SR;
        phase2 += (2 * Math.PI * freq * 2) / SR;
        const tri = (2 / Math.PI) * Math.asin(Math.sin(phase2));
        const subGain = t < 0.3 ? 0.22 * vel * Math.exp((-t / 0.25) * 5.4) : 0;
        const env = t < 0.012 ? (amp * 0.9 * t) / 0.012 : amp * 0.9 * Math.exp((-t / 0.95) * 8.5);
        sample = (Math.sin(phase1) + tri * subGain) * env;
      } else if (ev.voice === 'pluck') {
        phase1 += (2 * Math.PI * freq) / SR;
        const tri = (2 / Math.PI) * Math.asin(Math.sin(phase1));
        const fc0 = Math.min(5800, freq * 6.5);
        const fc1 = Math.max(220, freq * 1.15);
        const fc = fc0 * Math.pow(fc1 / fc0, Math.min(1, t / 0.42));
        const alpha = (2 * Math.PI * fc / SR) / (1 + 2 * Math.PI * fc / SR);
        lpState += alpha * (tri - lpState);
        const env = t < 0.004 ? (amp * 1.05 * t) / 0.004 : amp * 1.05 * Math.exp((-t / 0.56) * 8.5);
        sample = lpState * env;
      } else {
        phase1 += (2 * Math.PI * freq) / SR;
        phase2 += (2 * Math.PI * freq * 4) / SR;
        const hGain = t < 0.08 ? 0.28 * vel * Math.exp((-t / 0.055) * 5.6) : 0;
        const env = t < 0.005 ? (amp * t) / 0.005 : amp * Math.exp((-t / 0.46) * 8.5);
        sample = (Math.sin(phase1) + Math.sin(phase2) * hGain) * env;
      }
      dryL[startIdx + i] += sample * gainL;
      dryR[startIdx + i] += sample * gainR;
    }
  }

  // Tempo-synced stereo ping-pong delay + warm room reverb
  const dtDelay = Math.max(0.14, Math.min(0.65, (60 / scene.bpm) * 0.75));
  const dSampL = Math.floor(dtDelay * SR);
  const dSampR = Math.floor(dtDelay * 0.667 * SR);
  const dBufL = new Float32Array(totalLen);
  const dBufR = new Float32Array(totalLen);
  let dLpL = 0;
  let dLpR = 0;
  const dAlpha = (2 * Math.PI * 2600 / SR) / (1 + 2 * Math.PI * 2600 / SR);

  for (let i = 0; i < totalLen; i += 1) {
    dLpL += dAlpha * (dryL[i] - dLpL);
    dLpR += dAlpha * (dryR[i] - dLpR);
    dBufL[i] = dLpL + (i >= dSampR ? dBufR[i - dSampR] * 0.24 : 0);
    dBufR[i] = dLpR + (i >= dSampL ? dBufL[i - dSampL] * 0.28 : 0);
  }

  const combDelays = [1557, 1617, 1491, 1422];
  const revL = new Float32Array(totalLen);
  const revR = new Float32Array(totalLen);
  for (let c = 0; c < combDelays.length; c += 1) {
    const d = combDelays[c];
    const dR = d + 23;
    const bufL = new Float32Array(d);
    const bufR = new Float32Array(dR);
    let idxL = 0;
    let idxR = 0;
    let fltL = 0;
    let fltR = 0;
    for (let i = 0; i < totalLen; i += 1) {
      const outL = bufL[idxL];
      fltL = fltL * 0.45 + outL * 0.55;
      bufL[idxL] = dryL[i] * 0.25 + fltL * 0.78;
      idxL = (idxL + 1) % d;
      revL[i] += outL * 0.35;

      const outR = bufR[idxR];
      fltR = fltR * 0.45 + outR * 0.55;
      bufR[idxR] = dryR[i] * 0.25 + fltR * 0.78;
      idxR = (idxR + 1) % dR;
      revR[i] += outR * 0.35;
    }
  }

  const revSend = (scene.reverb || 0.4) * 0.55;
  const delWet = Math.min(0.32, (scene.reverb || 0.4) * 0.42);
  const dataBytes = totalLen * 4;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);

  for (let i = 0; i < totalLen; i += 1) {
    const l = dryL[i] + revL[i] * revSend + (i >= dSampL ? dBufL[i - dSampL] * delWet : 0);
    const r = dryR[i] + revR[i] * revSend + (i >= dSampR ? dBufR[i - dSampR] * delWet : 0);
    const ol = Math.tanh(l * 4.5) * 0.88;
    const or = Math.tanh(r * 4.5) * 0.88;
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(ol * 32767))), 44 + i * 4);
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(or * 32767))), 44 + i * 4 + 2);
  }
  fs.writeFileSync(outPath, buf);
  return { outPath, seconds: Number((totalLen / SR).toFixed(1)), events: events.length };
}

// CLI entrypoint
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const inputPath = args.find((a) => !a.startsWith('--'));
  if (!inputPath) {
    console.error('Usage: node scripts/compose-loom.mjs <score.json> [--out scene.json] [--wav preview.wav] [--duration 42]');
    process.exit(1);
  }
  const flag = (name) => {
    const idx = args.indexOf(name);
    return idx >= 0 && args[idx + 1] ? args[idx + 1] : null;
  };

  const score = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const t0 = Date.now();
  const result = compileScore(score);
  const elapsed = Date.now() - t0;
  console.log(`Compiled "${result.scene.name}" in ${elapsed}ms:`, result.stats);

  const outPath = flag('--out');
  if (outPath) {
    fs.writeFileSync(outPath, JSON.stringify({ scene: result.scene, encoded: result.encoded, stats: result.stats }, null, 2));
    console.log(`Wrote scene JSON -> ${outPath}`);
  }
  const wavPath = flag('--wav');
  if (wavPath) {
    const dur = Number(flag('--duration')) || Math.max(24, result.stats.cycleSec * 1.5);
    const wavInfo = renderSceneToWav(result.scene, wavPath, dur);
    console.log(`Rendered WAV (${wavInfo.seconds}s, ${wavInfo.events} events) -> ${wavInfo.outPath}`);
  }
}
