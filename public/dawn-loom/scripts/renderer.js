(function (root, factory) {
  const api = factory(root && root.DawnMusic, root && root.DawnPhysics);
  if (root) {
    root.DawnRenderer = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (DawnMusic, DawnPhysics) {
  'use strict';

  const WORLD_W = DawnPhysics ? DawnPhysics.WORLD_WIDTH : 1200;
  const WORLD_H = DawnPhysics ? DawnPhysics.WORLD_HEIGHT : 720;

  const VOICE_META = {
    marimba: { label: '木琴', dash: [] },
    bell: { label: '玻璃钟', dash: [6, 3] },
    rhodes: { label: '电钢', dash: [12, 3] },
    pluck: { label: '拨弦', dash: [3, 3] },
  };

  function getPalette(theme) {
    if (theme === 'dark') {
      return {
        bg: '#141619',
        stageBg: '#171a1f',
        surface: '#1a1d22',
        ink: '#e6e4dd',
        inkMuted: '#989da6',
        inkFaint: '#5e6570',
        border: '#2a2e36',
        dotGrid: 'rgba(230, 228, 221, 0.068)',
        accent: '#e89b3c',
        accentSoft: 'rgba(232, 155, 60, 0.22)',
        signal: '#38d4d1',
        signalSoft: 'rgba(56, 212, 209, 0.2)',
        warn: '#f0b25c',
        glowA: 'rgba(232, 155, 60, 0.11)',
        glowB: 'rgba(56, 212, 209, 0.08)',
        frame: '#262b33',
      };
    }
    return {
      bg: '#f4f2ec',
      stageBg: '#faf8f4',
      surface: '#faf8f4',
      ink: '#1c2024',
      inkMuted: '#555c65',
      inkFaint: '#8f969e',
      border: '#dcd6ca',
      dotGrid: 'rgba(28, 32, 36, 0.08)',
      accent: '#c4571c',
      accentSoft: 'rgba(196, 87, 28, 0.18)',
      signal: '#1b837f',
      signalSoft: 'rgba(27, 131, 127, 0.18)',
      warn: '#b4690e',
      glowA: 'rgba(196, 87, 28, 0.08)',
      glowB: 'rgba(27, 131, 127, 0.06)',
      frame: '#e2dcd0',
    };
  }

  function colorForTag(tag, pal) {
    if (tag === 'signal') return pal.signal;
    if (tag === 'ink') return pal.ink;
    return pal.accent;
  }

  function softForTag(tag, pal) {
    if (tag === 'signal') return pal.signalSoft;
    if (tag === 'ink') return pal.dotGrid;
    return pal.accentSoft;
  }

  function voiceColor(voice, pal) {
    if (voice === 'bell') return pal.signal;
    if (voice === 'rhodes') return pal.ink;
    if (voice === 'pluck') return pal.warn;
    return pal.accent;
  }

  function createTransform(viewW, viewH) {
    const pad = 16;
    const availW = Math.max(120, viewW - pad * 2);
    const availH = Math.max(120, viewH - pad * 2);
    const scale = Math.min(availW / WORLD_W, availH / WORLD_H);
    const offsetX = (viewW - WORLD_W * scale) / 2;
    const offsetY = (viewH - WORLD_H * scale) / 2;
    return { scale, offsetX, offsetY, viewW, viewH };
  }

  function clientToWorld(clientX, clientY, canvasRect, transform) {
    const sx = clientX - canvasRect.left;
    const sy = clientY - canvasRect.top;
    return {
      x: (sx - transform.offsetX) / transform.scale,
      y: (sy - transform.offsetY) / transform.scale,
    };
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function renderStage(ctx, viewW, viewH, dpr, state, ui) {
    const pal = getPalette(ui.theme);
    const transform = createTransform(viewW, viewH);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Outer desk background
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, viewW, viewH);

    // Stage frame & paper card
    const sx = transform.offsetX;
    const sy = transform.offsetY;
    const sw = WORLD_W * transform.scale;
    const sh = WORLD_H * transform.scale;

    drawRoundedRect(ctx, sx, sy, sw, sh, 10);
    ctx.fillStyle = pal.stageBg;
    ctx.fill();

    // Subtle dawn ambient gradients inside stage
    ctx.save();
    ctx.clip();
    if (ui.dawnGlow !== false) {
      const pulse = 0.5 + 0.5 * Math.sin((state.time || 0) * 0.25);
      const g1 = ctx.createRadialGradient(
        sx + sw * (0.24 + pulse * 0.06),
        sy + sh * 0.16,
        10,
        sx + sw * 0.28,
        sy + sh * 0.22,
        sw * 0.58
      );
      g1.addColorStop(0, pal.glowA);
      g1.addColorStop(1, 'transparent');
      ctx.fillStyle = g1;
      ctx.fillRect(sx, sy, sw, sh);

      const g2 = ctx.createRadialGradient(
        sx + sw * (0.82 - pulse * 0.05),
        sy + sh * 0.78,
        10,
        sx + sw * 0.8,
        sy + sh * 0.76,
        sw * 0.48
      );
      g2.addColorStop(0, pal.glowB);
      g2.addColorStop(1, 'transparent');
      ctx.fillStyle = g2;
      ctx.fillRect(sx, sy, sw, sh);
    }

    // Enter logical world space (1200 x 720)
    ctx.translate(transform.offsetX, transform.offsetY);
    ctx.scale(transform.scale, transform.scale);

    // Architectural dot grid
    ctx.fillStyle = pal.dotGrid;
    const gridStep = 40;
    for (let gx = gridStep; gx < WORLD_W; gx += gridStep) {
      for (let gy = gridStep; gy < WORLD_H; gy += gridStep) {
        ctx.beginPath();
        ctx.arc(gx, gy, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw portal pairing guide curves subtly behind elements
    const portalsByPair = new Map();
    for (const el of state.elements) {
      if (el.type === 'portal' && el.pairId) {
        if (!portalsByPair.has(el.pairId)) portalsByPair.set(el.pairId, []);
        portalsByPair.get(el.pairId).push(el);
      }
    }
    ctx.save();
    ctx.setLineDash([4, 6]);
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = pal.border;
    for (const pair of portalsByPair.values()) {
      if (pair.length >= 2) {
        ctx.beginPath();
        ctx.moveTo(pair[0].x, pair[0].y);
        const mx = (pair[0].x + pair[1].x) / 2 + 28;
        const my = (pair[0].y + pair[1].y) / 2;
        ctx.quadraticCurveTo(mx, my, pair[1].x, pair[1].y);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Draw predicted trajectories & beat-grid dots (behind elements so chimes stay crisp)
    if (ui.trajectories && ui.trajectories.length > 0) {
      drawTrajectories(ctx, ui.trajectories, pal);
    }

    // Draw acoustic ripples
    if (ui.ripples) {
      for (const rp of ui.ripples) {
        const alpha = Math.max(0, 1 - rp.t / rp.maxT);
        const radius = rp.r0 + rp.t * rp.speed;
        ctx.save();
        ctx.globalAlpha = alpha * 0.65;
        ctx.strokeStyle = rp.color === 'signal' ? pal.signal : rp.color === 'ink' ? pal.ink : pal.accent;
        ctx.lineWidth = 1.5 + alpha * 1.2;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Draw gravity wells field rings
    for (const el of state.elements) {
      if (el.type !== 'well') continue;
      const isAttract = el.mode !== 'repel';
      const col = isAttract ? pal.signal : pal.accent;
      const pulse = ((state.time || 0) * 0.45) % 1;
      for (let i = 0; i < 3; i += 1) {
        const p = (pulse + i / 3) % 1;
        const rad = isAttract ? 24 + (1 - p) * 90 : 24 + p * 90;
        const alpha = Math.sin(p * Math.PI) * 0.22;
        ctx.save();
        ctx.strokeStyle = col;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(el.x, el.y, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Draw elements
    for (const el of state.elements) {
      const selected = ui.selectedId === el.id;
      const hovered = ui.hoverId === el.id;

      if (el.type === 'chime') {
        drawChime(ctx, el, pal, ui.scaleId, selected, hovered);
      } else if (el.type === 'emitter') {
        drawEmitter(ctx, el, pal, selected, hovered);
      } else if (el.type === 'bumper') {
        drawBumper(ctx, el, pal, selected, hovered);
      } else if (el.type === 'well') {
        drawWell(ctx, el, pal, selected, hovered);
      } else if (el.type === 'gate') {
        drawGate(ctx, el, pal, selected, hovered);
      } else if (el.type === 'portal') {
        drawPortal(ctx, el, pal, selected, hovered, state.time || 0);
      }
    }

    // Draw spark motes
    if (ui.sparks) {
      for (const sp of ui.sparks) {
        const alpha = Math.max(0, 1 - sp.t / sp.maxT);
        ctx.save();
        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = sp.color === 'signal' ? pal.signal : sp.color === 'ink' ? pal.ink : pal.accent;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Draw marbles & tapered trails
    for (const m of state.marbles) {
      const col = colorForTag(m.color, pal);
      if (m.trail && m.trail.length > 1) {
        for (let i = 1; i < m.trail.length; i += 1) {
          const p0 = m.trail[i - 1];
          const p1 = m.trail[i];
          const t = i / m.trail.length;
          ctx.save();
          ctx.strokeStyle = col;
          ctx.globalAlpha = t * 0.34;
          ctx.lineWidth = m.r * 1.45 * t;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Soft marble halo
      ctx.save();
      ctx.fillStyle = softForTag(m.color, pal);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * 1.85, 0, Math.PI * 2);
      ctx.fill();

      // Core marble
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fill();

      // Crisp specular highlight
      ctx.fillStyle = 'rgba(255,255,255,0.58)';
      ctx.beginPath();
      ctx.arc(m.x - m.r * 0.3, m.y - m.r * 0.32, m.r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Ghost preview for chime drawing
    if (ui.draftChime) {
      const d = ui.draftChime;
      const len = Math.hypot(d.x2 - d.x1, d.y2 - d.y1);
      const col = voiceColor(ui.defaultVoice || 'marimba', pal);
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.setLineDash([8, 5]);
      ctx.beginPath();
      ctx.moveTo(d.x1, d.y1);
      ctx.lineTo(d.x2, d.y2);
      ctx.stroke();
      ctx.setLineDash([]);

      if (len >= 28 && DawnMusic) {
        const midi = DawnMusic.lengthToMidi(len, ui.scaleId);
        const name = DawnMusic.midiToName(midi);
        const vLabel = (VOICE_META[ui.defaultVoice] || VOICE_META.marimba).label;
        const text = `${name} · ${vLabel} · ${Math.round(len)}px`;
        drawTag(ctx, (d.x1 + d.x2) / 2, (d.y1 + d.y2) / 2 - 22, text, pal, col);
      }
      ctx.restore();
    }

    ctx.restore(); // end clip

    // Crisp hairline stage border
    drawRoundedRect(ctx, sx, sy, sw, sh, 10);
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Subtle corner metadata watermark inside stage (low noise editorial touch)
    ctx.save();
    ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = pal.inkFaint;
    ctx.textAlign = 'left';
    ctx.fillText(`DAWN-LOOM · ${ui.sceneName || ''}`, sx + 14, sy + sh - 12);
    ctx.textAlign = 'right';
    const noteCounter = ui.noteCount ? `${ui.noteCount} NOTES` : 'READY';
    ctx.fillText(`${ui.bpm || 100} BPM · ${noteCounter}`, sx + sw - 14, sy + sh - 12);
    ctx.restore();

    ctx.restore();
    return transform;
  }

  function drawChime(ctx, el, pal, scaleId, selected, hovered) {
    const col = voiceColor(el.voice, pal);
    const energy = el.energy || 0;
    const dx = el.x2 - el.x1;
    const dy = el.y2 - el.y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const vib = Math.sin(el.phase || 0) * energy * 7.5;
    const mx = (el.x1 + el.x2) / 2 + nx * vib;
    const my = (el.y1 + el.y2) / 2 + ny * vib;

    // Hit glow aura
    if (energy > 0.04) {
      ctx.save();
      ctx.strokeStyle = col;
      ctx.globalAlpha = energy * 0.35;
      ctx.lineWidth = 14 + energy * 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(el.x1, el.y1);
      ctx.quadraticCurveTo(mx, my, el.x2, el.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Core vibrating bar
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = selected ? 7 : hovered ? 6.5 : 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(el.x1, el.y1);
    ctx.quadraticCurveTo(mx, my, el.x2, el.y2);
    ctx.stroke();

    // Inner bright ridge
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(el.x1, el.y1);
    ctx.quadraticCurveTo(mx, my, el.x2, el.y2);
    ctx.stroke();

    // End pegs
    const pegR = selected ? 5.8 : hovered ? 5 : 4.2;
    for (const [px, py] of [[el.x1, el.y1], [el.x2, el.y2]]) {
      ctx.fillStyle = pal.stageBg;
      ctx.strokeStyle = selected ? pal.ink : col;
      ctx.lineWidth = selected ? 2.2 : 1.8;
      ctx.beginPath();
      ctx.arc(px, py, pegR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Pitch badge on hover/select only (keep playback visually clean)
    if ((selected || hovered) && DawnMusic && DawnPhysics) {
      const midi = DawnPhysics.computeChimeMidi(el, scaleId, DawnMusic);
      const name = DawnMusic.midiToName(midi);
      const vLabel = (VOICE_META[el.voice] || VOICE_META.marimba).label;
      const lockSuffix = typeof el.fixedMidi === 'number' && Number.isFinite(el.fixedMidi) ? ' · 锁音' : '';
      drawTag(ctx, (el.x1 + el.x2) / 2, (el.y1 + el.y2) / 2 - 20, `${name} · ${vLabel}${lockSuffix}`, pal, col);
    }
    ctx.restore();
  }

  function drawTrajectories(ctx, trajectories, pal) {
    for (const tr of trajectories) {
      if (!tr.points || tr.points.length < 2) continue;
      const col = colorForTag(tr.color, pal);
      ctx.save();
      ctx.strokeStyle = col;
      ctx.globalAlpha = tr.primary ? 0.36 : 0.14;
      ctx.lineWidth = tr.primary ? 1.8 : 1.1;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.moveTo(tr.points[0].x, tr.points[0].y);
      for (let i = 1; i < tr.points.length; i += 1) {
        ctx.lineTo(tr.points[i].x, tr.points[i].y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Beat markers along predicted path (major ring = 1 beat, minor dot = 1/2 beat)
      if (tr.beats && tr.primary) {
        for (const b of tr.beats) {
          ctx.globalAlpha = b.major ? 0.65 : 0.38;
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.major ? 3.2 : 2.0, 0, Math.PI * 2);
          ctx.fill();
          if (b.major) {
            ctx.strokeStyle = col;
            ctx.lineWidth = 1.2;
            ctx.globalAlpha = 0.42;
            ctx.beginPath();
            ctx.arc(b.x, b.y, 6.2, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }
      ctx.restore();
    }
  }

  function drawEmitter(ctx, el, pal, selected, hovered) {
    const col = colorForTag(el.color, pal);
    const hasRatchet = Array.isArray(el.angles) && el.angles.length > 1;
    const nextIdx = hasRatchet ? (el.angleIdx || 0) % el.angles.length : 0;
    const angle = hasRatchet && Number.isFinite(el.angles[nextIdx])
      ? el.angles[nextIdx]
      : (Number.isFinite(el.angle) ? el.angle : Math.PI / 2);
    const pulse = el.energy || 0;

    ctx.save();
    ctx.translate(el.x, el.y);

    // Ratchet multi-spoke guide ticks
    if (hasRatchet) {
      for (let i = 0; i < el.angles.length; i += 1) {
        const a = el.angles[i];
        if (!Number.isFinite(a)) continue;
        const isNext = i === nextIdx;
        ctx.save();
        ctx.strokeStyle = isNext ? col : pal.inkFaint;
        ctx.globalAlpha = isNext ? 0.72 : 0.32;
        ctx.lineWidth = isNext ? 2 : 1.1;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
        ctx.lineTo(Math.cos(a) * (isNext ? 31 : 27), Math.sin(a) * (isNext ? 31 : 27));
        ctx.stroke();
        ctx.restore();
      }
    }

    // Direction barrel
    ctx.rotate(angle);
    ctx.fillStyle = pal.stageBg;
    ctx.strokeStyle = col;
    ctx.lineWidth = selected ? 2.5 : 2;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(20 + pulse * 3, -4);
    ctx.lineTo(20 + pulse * 3, 4);
    ctx.lineTo(0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.rotate(-angle);

    // Outer euclidean rhythm ring (only shown for multi-step patterns; 1-step / ratchet emitters already show spokes)
    const steps = Math.max(1, el.steps || 8);
    const pulses = Math.max(0, el.pulses || 4);
    if (steps > 1) {
      const pat = DawnMusic ? DawnMusic.euclideanPattern(pulses, steps) : [true];
      const ringR = 23 + pulse * 2.5;
      for (let i = 0; i < pat.length; i += 1) {
        const a = (i / pat.length) * Math.PI * 2 - Math.PI / 2;
        const dx = Math.cos(a) * ringR;
        const dy = Math.sin(a) * ringR;
        const isCurrent = i === ((el.stepIdx || 0) - 1 + pat.length) % pat.length;
        ctx.fillStyle = pat[i] ? (isCurrent ? pal.ink : col) : pal.border;
        ctx.beginPath();
        ctx.arc(dx, dy, pat[i] ? (isCurrent ? 3.2 : 2.3) : 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Center hub
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, 12 + pulse * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.stageBg;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();

    if (selected || hovered) {
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 29, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBumper(ctx, el, pal, selected, hovered) {
    const r = (el.radius || 22) + (el.energy || 0) * 5;
    const col = el.sound === 'kick' ? pal.ink : el.sound === 'rim' ? pal.signal : pal.accent;
    ctx.save();
    ctx.fillStyle = softForTag(el.sound === 'rim' ? 'signal' : 'accent', pal);
    ctx.beginPath();
    ctx.arc(el.x, el.y, r + 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.stageBg;
    ctx.strokeStyle = col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(el.x, el.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(el.x, el.y, Math.max(5, r * 0.42), 0, Math.PI * 2);
    ctx.fill();

    if (selected || hovered) {
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.arc(el.x, el.y, r + 9, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWell(ctx, el, pal, selected, hovered) {
    const isAttract = el.mode !== 'repel';
    const col = isAttract ? pal.signal : pal.accent;
    const r = el.radius || 24;
    ctx.save();
    ctx.fillStyle = pal.stageBg;
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(el.x, el.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Symbol: + for attract, − for repel
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(el.x - 7, el.y);
    ctx.lineTo(el.x + 7, el.y);
    if (isAttract) {
      ctx.moveTo(el.x, el.y - 7);
      ctx.lineTo(el.x, el.y + 7);
    }
    ctx.stroke();

    if (selected || hovered) {
      drawTag(ctx, el.x, el.y - r - 18, isAttract ? '引力井' : '斥力井', pal, col);
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(el.x, el.y, r + 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawGate(ctx, el, pal, selected, hovered) {
    if (!DawnPhysics) return;
    const ep = DawnPhysics.gateEndpoints(el);
    const altAngle = el.state === 1 ? el.angleA : el.angleB;
    const r = el.radius || 36;
    const col = el.state === 1 ? pal.signal : pal.accent;

    ctx.save();
    // Ghost line showing alternate position
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(el.x - Math.cos(altAngle) * r, el.y - Math.sin(altAngle) * r);
    ctx.lineTo(el.x + Math.cos(altAngle) * r, el.y + Math.sin(altAngle) * r);
    ctx.stroke();
    ctx.setLineDash([]);

    // Active deflector bar
    ctx.strokeStyle = col;
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ep.x1, ep.y1);
    ctx.lineTo(ep.x2, ep.y2);
    ctx.stroke();

    // Pivot pin
    ctx.fillStyle = pal.stageBg;
    ctx.strokeStyle = selected || hovered ? pal.ink : col;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(el.x, el.y, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (selected || hovered) {
      drawTag(ctx, el.x, el.y - 36, '交替分流闸', pal, col);
    }
    ctx.restore();
  }

  function drawPortal(ctx, el, pal, selected, hovered, time) {
    const r = (el.radius || 24) + (el.energy || 0) * 4;
    const col = el.pairId && el.pairId.endsWith('b') ? pal.signal : pal.accent;
    ctx.save();
    ctx.translate(el.x, el.y);
    ctx.rotate(time * 0.9);
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.6;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.rotate(-time * 2.1);
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, 0, Math.PI * 1.4);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.rotate(time * 1.2);

    // Exit angle arrow
    const a = Number.isFinite(el.exitAngle) ? el.exitAngle : Math.PI / 2;
    const ax = Math.cos(a) * (r + 10);
    const ay = Math.sin(a) * (r + 10);
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * (r * 0.35), Math.sin(a) * (r * 0.35));
    ctx.lineTo(ax, ay);
    ctx.stroke();

    if (selected || hovered) {
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTag(ctx, x, y, text, pal, color) {
    ctx.save();
    ctx.font = '600 11px "JetBrains Mono", ui-monospace, monospace';
    const w = ctx.measureText(text).width + 14;
    const h = 20;
    const bx = Math.max(8, Math.min(WORLD_W - w - 8, x - w / 2));
    const by = Math.max(8, y - h / 2);
    drawRoundedRect(ctx, bx, by, w, h, 4);
    ctx.fillStyle = pal.surface;
    ctx.fill();
    ctx.strokeStyle = color || pal.border;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + w / 2, by + h / 2 + 0.5);
    ctx.restore();
  }

  function exportPostcardPng(sourceCanvas, meta) {
    const pal = getPalette(meta.theme);
    const W = 1280;
    const H = 860;
    const pad = 44;
    const off = document.createElement('canvas');
    off.width = W;
    off.height = H;
    const c = off.getContext('2d');

    c.fillStyle = pal.bg;
    c.fillRect(0, 0, W, H);

    // Subtle outer hairline border
    c.strokeStyle = pal.border;
    c.lineWidth = 2;
    c.strokeRect(20, 20, W - 40, H - 40);

    // Draw live stage snapshot
    const stageH = H - pad * 2 - 96;
    const srcRatio = sourceCanvas.width / Math.max(1, sourceCanvas.height);
    let drawW = W - pad * 2;
    let drawH = drawW / srcRatio;
    if (drawH > stageH) {
      drawH = stageH;
      drawW = drawH * srcRatio;
    }
    const dx = (W - drawW) / 2;
    const dy = pad;
    c.drawImage(sourceCanvas, dx, dy, drawW, drawH);

    // Archival footer strip
    const fy = H - 78;
    c.fillStyle = pal.ink;
    c.font = '600 22px system-ui, -apple-system, "PingFang SC", sans-serif';
    c.textAlign = 'left';
    c.fillText(`dawn-loom · ${meta.sceneName || '晨光工坊'}`, pad, fy);

    c.fillStyle = pal.inkMuted;
    c.font = '500 14px "JetBrains Mono", ui-monospace, monospace';
    c.fillText(
      `SCALE: ${meta.scaleName || ''}   BPM: ${meta.bpm || 100}   NOTES: ${meta.noteCount || 0}`,
      pad,
      fy + 28
    );

    c.textAlign = 'right';
    c.fillStyle = pal.accent;
    c.font = '600 14px "JetBrains Mono", ui-monospace, monospace';
    c.fillText(meta.dateLabel || '2026-12-29 · 06:47', W - pad, fy);
    c.fillStyle = pal.inkMuted;
    c.font = '400 13px system-ui, -apple-system, "PingFang SC", sans-serif';
    c.fillText('cooljz.github.io/dawn-loom · 物理弹珠音画工坊', W - pad, fy + 26);

    const url = off.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `dawn-loom-${meta.presetId || 'postcard'}-${meta.fileDate || '20261229'}.png`;
    a.click();
  }

  return {
    WORLD_W,
    WORLD_H,
    VOICE_META,
    getPalette,
    createTransform,
    clientToWorld,
    renderStage,
    exportPostcardPng,
  };
});
