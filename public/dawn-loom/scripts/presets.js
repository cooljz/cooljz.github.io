(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.DawnPresets = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  const PRESETS = [
    {
      id: 'dawn-0647',
      name: '破晓 · 06:47',
      subtitle: '双发射器 × 交替分流闸 × 传送回环',
      bpm: 102,
      gravity: 1.0,
      scaleId: 'pentatonic',
      reverb: 0.36,
      defaultVoice: 'marimba',
      elements: [
        // Primary terracotta emitter dropping into alternating gate
        {
          id: 'em-1',
          type: 'emitter',
          x: 340,
          y: 78,
          angle: Math.PI / 2 + 0.04,
          speed: 90,
          rateDiv: 2,
          pulses: 5,
          steps: 8,
          color: 'accent',
          stepIdx: 0,
          accum: 0.9,
        },
        // Secondary teal emitter playing a gentle bass/mid counter-melody
        {
          id: 'em-2',
          type: 'emitter',
          x: 880,
          y: 96,
          angle: Math.PI / 2 - 0.14,
          speed: 105,
          rateDiv: 3,
          pulses: 3,
          steps: 8,
          color: 'signal',
          stepIdx: 0,
          accum: 0.6,
        },
        // Alternating deflector gate splits left/right phrases
        {
          id: 'gt-1',
          type: 'gate',
          x: 340,
          y: 196,
          radius: 40,
          angleA: 0.36,
          angleB: -0.36,
          state: 0,
          cooldown: 0,
          energy: 0,
        },
        // Left branch chimes
        {
          id: 'ch-1',
          type: 'chime',
          x1: 145,
          y1: 270,
          x2: 300,
          y2: 340,
          voice: 'bell',
          restitution: 0.86,
          pitchOffset: 0,
          energy: 0,
          phase: 0,
        },
        {
          id: 'ch-2',
          type: 'chime',
          x1: 280,
          y1: 455,
          x2: 470,
          y2: 415,
          voice: 'marimba',
          restitution: 0.88,
          pitchOffset: -1,
          energy: 0,
          phase: 0,
        },
        // Right branch chimes
        {
          id: 'ch-3',
          type: 'chime',
          x1: 390,
          y1: 265,
          x2: 535,
          y2: 325,
          voice: 'marimba',
          restitution: 0.88,
          pitchOffset: 1,
          energy: 0,
          phase: 0,
        },
        {
          id: 'ch-4',
          type: 'chime',
          x1: 525,
          y1: 445,
          x2: 720,
          y2: 495,
          voice: 'rhodes',
          restitution: 0.86,
          pitchOffset: 0,
          energy: 0,
          phase: 0,
        },
        // Right emitter melodic cascade
        {
          id: 'ch-5',
          type: 'chime',
          x1: 735,
          y1: 275,
          x2: 955,
          y2: 220,
          voice: 'rhodes',
          restitution: 0.88,
          pitchOffset: -1,
          energy: 0,
          phase: 0,
        },
        {
          id: 'ch-6',
          type: 'chime',
          x1: 690,
          y1: 375,
          x2: 830,
          y2: 335,
          voice: 'pluck',
          restitution: 0.88,
          pitchOffset: 1,
          energy: 0,
          phase: 0,
        },
        // Center soft woodblock bumper keeps energy dancing
        {
          id: 'bm-1',
          type: 'bumper',
          x: 790,
          y: 500,
          radius: 26,
          boost: 1.15,
          sound: 'wood',
          energy: 0,
        },
        // Long low anchor chime at bottom-left feeding portal
        {
          id: 'ch-7',
          type: 'chime',
          x1: 280,
          y1: 580,
          x2: 535,
          y2: 642,
          voice: 'marimba',
          restitution: 0.86,
          pitchOffset: -2,
          energy: 0,
          phase: 0,
        },
        // Paired portals recycle marbles from bottom-right back to upper-center
        {
          id: 'pt-a',
          type: 'portal',
          pairId: 'loop-1',
          x: 938,
          y: 565,
          radius: 30,
          exitAngle: -Math.PI / 2,
          energy: 0,
        },
        {
          id: 'pt-b',
          type: 'portal',
          pairId: 'loop-1',
          x: 590,
          y: 120,
          radius: 24,
          exitAngle: 0.65,
          energy: 0,
        },
      ],
    },
    {
      id: 'binary-orbit',
      name: '双星共振',
      subtitle: '引力井 × 斥力井 × 玻璃钟泛音',
      bpm: 88,
      gravity: 0.42,
      scaleId: 'lydian',
      reverb: 0.48,
      defaultVoice: 'bell',
      elements: [
        {
          id: 'em-b1',
          type: 'emitter',
          x: 245,
          y: 195,
          angle: 0.35,
          speed: 225,
          rateDiv: 3,
          pulses: 4,
          steps: 8,
          color: 'signal',
          stepIdx: 0,
          accum: 0.9,
        },
        {
          id: 'em-b2',
          type: 'emitter',
          x: 955,
          y: 185,
          angle: Math.PI - 0.35,
          speed: 215,
          rateDiv: 4,
          pulses: 3,
          steps: 8,
          color: 'accent',
          stepIdx: 0,
          accum: 0.7,
        },
        {
          id: 'wl-1',
          type: 'well',
          x: 495,
          y: 355,
          radius: 24,
          strength: 260000,
          mode: 'attract',
          energy: 0,
        },
        {
          id: 'wl-2',
          type: 'well',
          x: 745,
          y: 355,
          radius: 24,
          strength: 180000,
          mode: 'repel',
          energy: 0,
        },
        // Curved harmonic bowl around the twin wells
        {
          id: 'ch-b1',
          type: 'chime',
          x1: 315,
          y1: 295,
          x2: 435,
          y2: 400,
          voice: 'bell',
          restitution: 0.94,
          pitchOffset: 1,
          energy: 0,
          phase: 0,
        },
        {
          id: 'ch-b2',
          type: 'chime',
          x1: 710,
          y1: 255,
          x2: 910,
          y2: 330,
          voice: 'rhodes',
          restitution: 0.92,
          pitchOffset: 0,
          energy: 0,
          phase: 0,
        },
        {
          id: 'ch-b3',
          type: 'chime',
          x1: 295,
          y1: 545,
          x2: 470,
          y2: 470,
          voice: 'bell',
          restitution: 0.94,
          pitchOffset: 2,
          energy: 0,
          phase: 0,
        },
        {
          id: 'ch-b4',
          type: 'chime',
          x1: 425,
          y1: 575,
          x2: 655,
          y2: 545,
          voice: 'marimba',
          restitution: 0.92,
          pitchOffset: -2,
          energy: 0,
          phase: 0,
        },
        {
          id: 'ch-b5',
          type: 'chime',
          x1: 735,
          y1: 155,
          x2: 890,
          y2: 140,
          voice: 'pluck',
          restitution: 0.92,
          pitchOffset: 1,
          energy: 0,
          phase: 0,
        },
        {
          id: 'bm-b1',
          type: 'bumper',
          x: 610,
          y: 380,
          radius: 22,
          boost: 1.2,
          sound: 'rim',
          energy: 0,
        },
      ],
    },
    {
      id: 'euclidean-rain',
      name: '欧几里得雨滴',
      subtitle: '5/8 × 3/8 节奏 × 双闸木琴阶梯',
      bpm: 118,
      gravity: 1.1,
      scaleId: 'hirajoshi',
      reverb: 0.32,
      defaultVoice: 'marimba',
      elements: [
        {
          id: 'em-e1',
          type: 'emitter',
          x: 430,
          y: 72,
          angle: Math.PI / 2,
          speed: 80,
          rateDiv: 2,
          pulses: 5,
          steps: 8,
          color: 'accent',
          stepIdx: 0,
          accum: 0.9,
        },
        {
          id: 'em-e2',
          type: 'emitter',
          x: 780,
          y: 72,
          angle: Math.PI / 2,
          speed: 80,
          rateDiv: 2,
          pulses: 3,
          steps: 8,
          color: 'signal',
          stepIdx: 0,
          accum: 0.9,
        },
        {
          id: 'gt-e1',
          type: 'gate',
          x: 430,
          y: 195,
          radius: 36,
          angleA: 0.35,
          angleB: -0.35,
          state: 0,
          cooldown: 0,
          energy: 0,
        },
        {
          id: 'gt-e2',
          type: 'gate',
          x: 780,
          y: 195,
          radius: 36,
          angleA: -0.35,
          angleB: 0.35,
          state: 1,
          cooldown: 0,
          energy: 0,
        },
        // Left stepped staircase
        { id: 'ch-e1', type: 'chime', x1: 230, y1: 295, x2: 365, y2: 335, voice: 'marimba', restitution: 0.85, pitchOffset: 2, energy: 0, phase: 0 },
        { id: 'ch-e2', type: 'chime', x1: 350, y1: 425, x2: 520, y2: 380, voice: 'pluck', restitution: 0.86, pitchOffset: 0, energy: 0, phase: 0 },
        { id: 'ch-e3', type: 'chime', x1: 185, y1: 480, x2: 365, y2: 555, voice: 'marimba', restitution: 0.86, pitchOffset: -1, energy: 0, phase: 0 },
        // Right stepped staircase
        { id: 'ch-e4', type: 'chime', x1: 830, y1: 335, x2: 965, y2: 295, voice: 'marimba', restitution: 0.85, pitchOffset: 1, energy: 0, phase: 0 },
        { id: 'ch-e5', type: 'chime', x1: 660, y1: 390, x2: 835, y2: 445, voice: 'bell', restitution: 0.86, pitchOffset: 0, energy: 0, phase: 0 },
        { id: 'ch-e6', type: 'chime', x1: 790, y1: 560, x2: 1015, y2: 490, voice: 'rhodes', restitution: 0.86, pitchOffset: -2, energy: 0, phase: 0 },
        // Center pulse bumper
        { id: 'bm-e1', type: 'bumper', x: 600, y: 525, radius: 24, boost: 1.18, sound: 'kick', energy: 0 },
        { id: 'ch-e7', type: 'chime', x1: 430, y1: 600, x2: 765, y2: 642, voice: 'marimba', restitution: 0.85, pitchOffset: -3, energy: 0, phase: 0 },
      ],
    },
    {
      id: 'solstice-2027',
      name: '跨年倒影 · 2026→2027',
      subtitle: '双传送门 × 三重音色 × 和弦瀑布',
      bpm: 94,
      gravity: 0.92,
      scaleId: 'major9',
      reverb: 0.44,
      defaultVoice: 'rhodes',
      elements: [
        { id: 'em-s1', type: 'emitter', x: 250, y: 80, angle: 1.38, speed: 120, rateDiv: 2, pulses: 4, steps: 8, color: 'accent', stepIdx: 0, accum: 0.9 },
        { id: 'em-s2', type: 'emitter', x: 950, y: 80, angle: 1.76, speed: 120, rateDiv: 2, pulses: 3, steps: 8, color: 'signal', stepIdx: 0, accum: 0.6 },
        { id: 'ch-s1', type: 'chime', x1: 180, y1: 235, x2: 405, y2: 295, voice: 'rhodes', restitution: 0.88, pitchOffset: 0, energy: 0, phase: 0 },
        { id: 'ch-s2', type: 'chime', x1: 795, y1: 295, x2: 1020, y2: 235, voice: 'rhodes', restitution: 0.88, pitchOffset: 0, energy: 0, phase: 0 },
        { id: 'gt-s1', type: 'gate', x: 600, y: 260, radius: 42, angleA: 0.34, angleB: -0.34, state: 0, cooldown: 0, energy: 0 },
        { id: 'ch-s3', type: 'chime', x1: 355, y1: 420, x2: 530, y2: 470, voice: 'bell', restitution: 0.88, pitchOffset: 1, energy: 0, phase: 0 },
        { id: 'ch-s4', type: 'chime', x1: 670, y1: 470, x2: 845, y2: 420, voice: 'bell', restitution: 0.88, pitchOffset: 1, energy: 0, phase: 0 },
        { id: 'ch-s5', type: 'chime', x1: 470, y1: 590, x2: 730, y2: 590, voice: 'marimba', restitution: 0.86, pitchOffset: -1, energy: 0, phase: 0 },
        { id: 'bm-s1', type: 'bumper', x: 600, y: 400, radius: 22, boost: 1.18, sound: 'wood', energy: 0 },
        { id: 'pt-s1a', type: 'portal', pairId: 'sol-a', x: 260, y: 550, radius: 26, exitAngle: -0.9, energy: 0 },
        { id: 'pt-s1b', type: 'portal', pairId: 'sol-a', x: 545, y: 120, radius: 22, exitAngle: 1.25, energy: 0 },
        { id: 'pt-s2a', type: 'portal', pairId: 'sol-b', x: 940, y: 550, radius: 26, exitAngle: -2.24, energy: 0 },
        { id: 'pt-s2b', type: 'portal', pairId: 'sol-b', x: 655, y: 120, radius: 22, exitAngle: 1.89, energy: 0 },
      ],
    },
    {
      id: 'blank',
      name: '空白工坊',
      subtitle: '保留一个发射器，自由手绘琴键',
      bpm: 100,
      gravity: 1.0,
      scaleId: 'pentatonic',
      reverb: 0.34,
      defaultVoice: 'marimba',
      elements: [
        {
          id: 'em-0',
          type: 'emitter',
          x: 600,
          y: 88,
          angle: Math.PI / 2,
          speed: 95,
          rateDiv: 2,
          pulses: 4,
          steps: 8,
          color: 'accent',
          stepIdx: 0,
          accum: 0.85,
        },
      ],
    },
  ];

  function getPresetList() {
    return PRESETS.map((p) => ({
      id: p.id,
      name: p.name,
      subtitle: p.subtitle,
    }));
  }

  function getPreset(id) {
    const found = PRESETS.find((p) => p.id === id) || PRESETS[0];
    return deepClone(found);
  }

  function toBase64Url(str) {
    let base64;
    if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
      base64 = Buffer.from(str, 'utf8').toString('base64');
    } else {
      const bytes = new TextEncoder().encode(str);
      let bin = '';
      for (let i = 0; i < bytes.length; i += 1) bin += String.fromCharCode(bytes[i]);
      base64 = btoa(bin);
    }
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromBase64Url(str) {
    const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
    if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
      return Buffer.from(padded, 'base64').toString('utf8');
    }
    const bin = atob(padded);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  const ALLOWED_TYPES = new Set(['chime', 'emitter', 'bumper', 'well', 'gate', 'portal']);

  function isNum(v) {
    return typeof v === 'number' && Number.isFinite(v);
  }

  function sanitizeElement(el, idx) {
    if (!el || typeof el !== 'object' || !ALLOWED_TYPES.has(el.type)) return null;
    const id = typeof el.id === 'string' && el.id.length <= 40 ? el.id : `el-${idx}`;
    if (el.type === 'chime') {
      if (!isNum(el.x1) || !isNum(el.y1) || !isNum(el.x2) || !isNum(el.y2)) return null;
      return {
        id,
        type: 'chime',
        x1: Math.round(el.x1 * 10) / 10,
        y1: Math.round(el.y1 * 10) / 10,
        x2: Math.round(el.x2 * 10) / 10,
        y2: Math.round(el.y2 * 10) / 10,
        voice: ['marimba', 'bell', 'rhodes', 'pluck'].includes(el.voice) ? el.voice : 'marimba',
        restitution: isNum(el.restitution) ? Math.max(0.2, Math.min(1.2, el.restitution)) : 0.88,
        pitchOffset: isNum(el.pitchOffset) ? Math.max(-7, Math.min(7, Math.round(el.pitchOffset))) : 0,
        energy: 0,
        phase: 0,
      };
    }
    if (el.type === 'emitter') {
      if (!isNum(el.x) || !isNum(el.y)) return null;
      return {
        id,
        type: 'emitter',
        x: Math.round(el.x * 10) / 10,
        y: Math.round(el.y * 10) / 10,
        angle: isNum(el.angle) ? el.angle : Math.PI / 2,
        speed: isNum(el.speed) ? Math.max(10, Math.min(600, el.speed)) : 120,
        rateDiv: isNum(el.rateDiv) ? Math.max(1, Math.min(8, Math.round(el.rateDiv))) : 2,
        pulses: isNum(el.pulses) ? Math.max(0, Math.min(16, Math.round(el.pulses))) : 4,
        steps: isNum(el.steps) ? Math.max(1, Math.min(16, Math.round(el.steps))) : 8,
        color: ['accent', 'signal', 'ink'].includes(el.color) ? el.color : 'accent',
        stepIdx: 0,
        accum: 0.8,
      };
    }
    if (el.type === 'bumper') {
      if (!isNum(el.x) || !isNum(el.y)) return null;
      return {
        id,
        type: 'bumper',
        x: Math.round(el.x * 10) / 10,
        y: Math.round(el.y * 10) / 10,
        radius: isNum(el.radius) ? Math.max(10, Math.min(60, el.radius)) : 22,
        boost: isNum(el.boost) ? Math.max(0.8, Math.min(2.0, el.boost)) : 1.18,
        sound: ['kick', 'wood', 'rim'].includes(el.sound) ? el.sound : 'wood',
        energy: 0,
      };
    }
    if (el.type === 'well') {
      if (!isNum(el.x) || !isNum(el.y)) return null;
      return {
        id,
        type: 'well',
        x: Math.round(el.x * 10) / 10,
        y: Math.round(el.y * 10) / 10,
        radius: isNum(el.radius) ? Math.max(12, Math.min(48, el.radius)) : 24,
        strength: isNum(el.strength) ? Math.max(20000, Math.min(600000, el.strength)) : 180000,
        mode: el.mode === 'repel' ? 'repel' : 'attract',
        energy: 0,
      };
    }
    if (el.type === 'gate') {
      if (!isNum(el.x) || !isNum(el.y)) return null;
      return {
        id,
        type: 'gate',
        x: Math.round(el.x * 10) / 10,
        y: Math.round(el.y * 10) / 10,
        radius: isNum(el.radius) ? Math.max(16, Math.min(72, el.radius)) : 36,
        angleA: isNum(el.angleA) ? el.angleA : 0.36,
        angleB: isNum(el.angleB) ? el.angleB : -0.36,
        state: el.state === 1 ? 1 : 0,
        cooldown: 0,
        energy: 0,
      };
    }
    if (el.type === 'portal') {
      if (!isNum(el.x) || !isNum(el.y) || typeof el.pairId !== 'string') return null;
      return {
        id,
        type: 'portal',
        pairId: el.pairId.slice(0, 32),
        x: Math.round(el.x * 10) / 10,
        y: Math.round(el.y * 10) / 10,
        radius: isNum(el.radius) ? Math.max(14, Math.min(48, el.radius)) : 24,
        exitAngle: isNum(el.exitAngle) ? el.exitAngle : Math.PI / 2,
        energy: 0,
      };
    }
    return null;
  }

  function serializeScene(scene) {
    const clean = {
      v: 1,
      name: typeof scene.name === 'string' ? scene.name.slice(0, 48) : '自定义场景',
      bpm: isNum(scene.bpm) ? Math.max(40, Math.min(220, Math.round(scene.bpm))) : 100,
      gravity: isNum(scene.gravity) ? Math.max(0, Math.min(2.5, Math.round(scene.gravity * 100) / 100)) : 1.0,
      scaleId: typeof scene.scaleId === 'string' ? scene.scaleId : 'pentatonic',
      reverb: isNum(scene.reverb) ? Math.max(0, Math.min(1, Math.round(scene.reverb * 100) / 100)) : 0.35,
      defaultVoice: ['marimba', 'bell', 'rhodes', 'pluck'].includes(scene.defaultVoice)
        ? scene.defaultVoice
        : 'marimba',
      elements: Array.isArray(scene.elements)
        ? scene.elements.slice(0, 120).map((el, i) => sanitizeElement(el, i)).filter(Boolean)
        : [],
    };
    return toBase64Url(JSON.stringify(clean));
  }

  function deserializeScene(encoded) {
    if (typeof encoded !== 'string' || !encoded.trim() || encoded.length > 24000) {
      return null;
    }
    try {
      const json = fromBase64Url(encoded.trim());
      const parsed = JSON.parse(json);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.elements)) {
        return null;
      }
      const elements = parsed.elements
        .slice(0, 120)
        .map((el, i) => sanitizeElement(el, i))
        .filter(Boolean);
      return {
        id: 'shared',
        name: typeof parsed.name === 'string' ? parsed.name.slice(0, 48) : '分享场景',
        subtitle: '来自 URL 链接',
        bpm: isNum(parsed.bpm) ? Math.max(40, Math.min(220, Math.round(parsed.bpm))) : 100,
        gravity: isNum(parsed.gravity) ? Math.max(0, Math.min(2.5, parsed.gravity)) : 1.0,
        scaleId: typeof parsed.scaleId === 'string' ? parsed.scaleId : 'pentatonic',
        reverb: isNum(parsed.reverb) ? Math.max(0, Math.min(1, parsed.reverb)) : 0.35,
        defaultVoice: ['marimba', 'bell', 'rhodes', 'pluck'].includes(parsed.defaultVoice)
          ? parsed.defaultVoice
          : 'marimba',
        elements,
      };
    } catch {
      return null;
    }
  }

  return {
    PRESETS,
    getPresetList,
    getPreset,
    serializeScene,
    deserializeScene,
  };
});
