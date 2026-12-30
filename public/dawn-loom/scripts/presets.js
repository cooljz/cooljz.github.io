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
      id: "dawn-nocturne",
      name: "晨光织梦 · 双声部",
      subtitle: "双手复调 × 8小节 A/B 乐段 × Fmaj7–G6–Em7–Am9",
      bpm: 92,
      gravity: 0.36,
      scaleId: "lydian",
      reverb: 0.48,
      defaultVoice: "rhodes",
      elements: [
        { id: "em-lh", type: "emitter", x: 244, y: 26, angle: 1.571, speed: 205, rateDiv: 8, pulses: 1, steps: 1, color: "signal", stepIdx: 0, accum: 2.35 },
        { id: "glh-0", type: "gate", x: 244, y: 90, radius: 19, angleA: -0.48, angleB: 0.48, state: 0, cooldown: 0, energy: 0 },
        { id: "plhL-a", type: "portal", pairId: "plhL", x: 189.9, y: 53.6, radius: 17, exitAngle: 1.571, energy: 0 },
        { id: "plhL-b", type: "portal", pairId: "plhL", x: 128, y: 114, radius: 14, exitAngle: 1.571, energy: 0 },
        { id: "plhR-a", type: "portal", pairId: "plhR", x: 298.1, y: 53.6, radius: 17, exitAngle: 1.571, energy: 0 },
        { id: "plhR-b", type: "portal", pairId: "plhR", x: 360, y: 114, radius: 14, exitAngle: 1.571, energy: 0 },
        { id: "glh-L", type: "gate", x: 128, y: 224, radius: 19, angleA: -0.085, angleB: 0.085, state: 0, cooldown: 0, energy: 0 },
        { id: "glh-R", type: "gate", x: 360, y: 224, radius: 19, angleA: -0.085, angleB: 0.085, state: 0, cooldown: 0, energy: 0 },
        { id: "em-rh", type: "emitter", x: 836, y: 26, angle: 1.571, speed: 235, rateDiv: 8, pulses: 1, steps: 1, color: "accent", stepIdx: 0, accum: 2.35 },
        { id: "grh-0", type: "gate", x: 836, y: 88, radius: 19, angleA: -0.48, angleB: 0.48, state: 0, cooldown: 0, energy: 0 },
        { id: "prhL-a", type: "portal", pairId: "prhL", x: 783.1, y: 50, radius: 17, exitAngle: 1.571, energy: 0 },
        { id: "prhL-b", type: "portal", pairId: "prhL", x: 660, y: 28, radius: 14, exitAngle: 1.571, energy: 0 },
        { id: "prhR-a", type: "portal", pairId: "prhR", x: 888.9, y: 50, radius: 17, exitAngle: 1.571, energy: 0 },
        { id: "prhR-b", type: "portal", pairId: "prhR", x: 1012, y: 28, radius: 14, exitAngle: 1.571, energy: 0 },
        { id: "grh-L", type: "gate", x: 660, y: 114, radius: 19, angleA: -0.48, angleB: 0.48, state: 0, cooldown: 0, energy: 0 },
        { id: "grh-R", type: "gate", x: 1012, y: 114, radius: 19, angleA: -0.48, angleB: 0.48, state: 0, cooldown: 0, energy: 0 },
        { id: "prhLL-a", type: "portal", pairId: "prhLL", x: 610.8, y: 78.6, radius: 17, exitAngle: 1.571, energy: 0 },
        { id: "prhLL-b", type: "portal", pairId: "prhLL", x: 572, y: 136, radius: 14, exitAngle: 1.571, energy: 0 },
        { id: "prhLR-a", type: "portal", pairId: "prhLR", x: 709.2, y: 78.6, radius: 17, exitAngle: 1.571, energy: 0 },
        { id: "prhLR-b", type: "portal", pairId: "prhLR", x: 748, y: 136, radius: 14, exitAngle: 1.571, energy: 0 },
        { id: "prhRL-a", type: "portal", pairId: "prhRL", x: 962.8, y: 78.6, radius: 17, exitAngle: 1.571, energy: 0 },
        { id: "prhRL-b", type: "portal", pairId: "prhRL", x: 924, y: 136, radius: 14, exitAngle: 1.571, energy: 0 },
        { id: "prhRR-a", type: "portal", pairId: "prhRR", x: 1061.2, y: 78.6, radius: 17, exitAngle: 1.571, energy: 0 },
        { id: "prhRR-b", type: "portal", pairId: "prhRR", x: 1100, y: 136, radius: 14, exitAngle: 1.571, energy: 0 },
        { id: "grh-LL", type: "gate", x: 572, y: 224, radius: 19, angleA: -0.085, angleB: 0.085, state: 0, cooldown: 0, energy: 0 },
        { id: "grh-LR", type: "gate", x: 748, y: 224, radius: 19, angleA: -0.085, angleB: 0.085, state: 0, cooldown: 0, energy: 0 },
        { id: "grh-RL", type: "gate", x: 924, y: 224, radius: 19, angleA: -0.085, angleB: 0.085, state: 0, cooldown: 0, energy: 0 },
        { id: "grh-RR", type: "gate", x: 1100, y: 224, radius: 19, angleA: -0.085, angleB: 0.085, state: 0, cooldown: 0, energy: 0 },
        { id: "lh-b1-0", type: "chime", x1: 53.6, y1: 281.8, x2: 74.3, y2: 508.8, voice: "marimba", restitution: 0.85, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "lh-b1-1", type: "chime", x1: 93.8, y1: 347.5, x2: 108.1, y2: 504.9, voice: "rhodes", restitution: 0.45, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "lh-b1-2", type: "chime", x1: 46.7, y1: 587.5, x2: 112.8, y2: 571.4, voice: "rhodes", restitution: 0.25, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "lh-b1-3", type: "chime", x1: 18.2, y1: 579.6, x2: 68, y2: 468.3, voice: "rhodes", restitution: 0.3, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "lh-b2-0", type: "chime", x1: 284, y1: 263.9, x2: 303, y2: 473, voice: "marimba", restitution: 0.85, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "lh-b2-1", type: "chime", x1: 327.1, y1: 362.6, x2: 339.8, y2: 502, voice: "rhodes", restitution: 0.85, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "lh-b2-2", type: "chime", x1: 302.3, y1: 578.9, x2: 352, y2: 572.9, voice: "rhodes", restitution: 0.25, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "lh-b2-3", type: "chime", x1: 261.1, y1: 668.5, x2: 278, y2: 529.5, voice: "rhodes", restitution: 0.3, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "lh-b3-0", type: "chime", x1: 187.8, y1: 442.2, x2: 203.5, y2: 268.9, voice: "marimba", restitution: 0.45, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "lh-b3-1", type: "chime", x1: 162.4, y1: 404.1, x2: 173.4, y2: 282.6, voice: "rhodes", restitution: 1.05, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "lh-b3-2", type: "chime", x1: 135.9, y1: 572.9, x2: 185.5, y2: 578.9, voice: "rhodes", restitution: 0.25, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "lh-b3-3", type: "chime", x1: 205.3, y1: 545.9, x2: 240.4, y2: 624.4, voice: "rhodes", restitution: 0.8, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "lh-b4-0", type: "chime", x1: 418.4, y1: 457.6, x2: 435.8, y2: 266.4, voice: "marimba", restitution: 0.45, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "lh-b4-1", type: "chime", x1: 389.5, y1: 457.5, x2: 400.6, y2: 336, voice: "rhodes", restitution: 0.85, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "lh-b4-2", type: "chime", x1: 371.8, y1: 573.4, x2: 413.5, y2: 578.4, voice: "rhodes", restitution: 0.25, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "lh-b4-3", type: "chime", x1: 432.7, y1: 541.4, x2: 450.8, y2: 588, voice: "rhodes", restitution: 0.8, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "rh-b1-0", type: "chime", x1: 494.4, y1: 261.6, x2: 535.2, y2: 271.6, voice: "bell", restitution: 0.42, pitchOffset: -5, energy: 0, phase: 0 },
        { id: "rh-b1-1", type: "chime", x1: 552.1, y1: 313.5, x2: 569.2, y2: 275.2, voice: "rhodes", restitution: 0.96, pitchOffset: -6, energy: 0, phase: 0 },
        { id: "rh-b1-2", type: "chime", x1: 498.3, y1: 273.4, x2: 515.4, y2: 311.7, voice: "bell", restitution: 0.25, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "rh-b1-3", type: "chime", x1: 548.4, y1: 421.4, x2: 569.2, y2: 356.7, voice: "rhodes", restitution: 0.65, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "rh-b1-4", type: "chime", x1: 508.2, y1: 417.8, x2: 523.4, y2: 378.6, voice: "pluck", restitution: 1.05, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "rh-b2-0", type: "chime", x1: 846.4, y1: 261.6, x2: 887.2, y2: 271.6, voice: "bell", restitution: 0.42, pitchOffset: -6, energy: 0, phase: 0 },
        { id: "rh-b2-1", type: "chime", x1: 904.1, y1: 313.5, x2: 921.2, y2: 275.2, voice: "rhodes", restitution: 0.78, pitchOffset: -5, energy: 0, phase: 0 },
        { id: "rh-b2-2", type: "chime", x1: 856.8, y1: 325.2, x2: 873.9, y2: 286.8, voice: "bell", restitution: 1.14, pitchOffset: -3, energy: 0, phase: 0 },
        { id: "rh-b2-3", type: "chime", x1: 845, y1: 414.4, x2: 872.7, y2: 446, voice: "rhodes", restitution: 0.25, pitchOffset: -5, energy: 0, phase: 0 },
        { id: "rh-b2-4", type: "chime", x1: 906.2, y1: 419.5, x2: 921.5, y2: 458.7, voice: "pluck", restitution: 1.05, pitchOffset: -6, energy: 0, phase: 0 },
        { id: "rh-b3-0", type: "chime", x1: 666.5, y1: 260.7, x2: 715.1, y2: 272.6, voice: "bell", restitution: 0.42, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "rh-b3-1", type: "chime", x1: 728, y1: 313.5, x2: 745.1, y2: 275.2, voice: "rhodes", restitution: 0.78, pitchOffset: -6, energy: 0, phase: 0 },
        { id: "rh-b3-2", type: "chime", x1: 684.1, y1: 317.5, x2: 701.3, y2: 279.2, voice: "bell", restitution: 1.14, pitchOffset: -5, energy: 0, phase: 0 },
        { id: "rh-b3-3", type: "chime", x1: 668.4, y1: 414.3, x2: 696.1, y2: 445.9, voice: "rhodes", restitution: 0.25, pitchOffset: -6, energy: 0, phase: 0 },
        { id: "rh-b3-4", type: "chime", x1: 726.9, y1: 412.4, x2: 745, y2: 459, voice: "pluck", restitution: 1.05, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "rh-b4-0", type: "chime", x1: 1022.4, y1: 261.6, x2: 1063.2, y2: 271.6, voice: "bell", restitution: 0.42, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "rh-b4-1", type: "chime", x1: 1077.3, y1: 319.7, x2: 1097.7, y2: 274.1, voice: "rhodes", restitution: 1.14, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "rh-b4-2", type: "chime", x1: 1030, y1: 362.7, x2: 1036.2, y2: 295, voice: "bell", restitution: 0.45, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "rh-b4-3", type: "chime", x1: 1068.1, y1: 421, x2: 1095.8, y2: 389.4, voice: "rhodes", restitution: 0.25, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "rh-b4-4", type: "chime", x1: 1016.8, y1: 440, x2: 1032, y2: 400.8, voice: "pluck", restitution: 1.05, pitchOffset: -5, energy: 0, phase: 0 },
        { id: "rh-b5-0", type: "chime", x1: 608.8, y1: 271.6, x2: 649.6, y2: 261.6, voice: "bell", restitution: 0.42, pitchOffset: -2, energy: 0, phase: 0 },
        { id: "rh-b5-1", type: "chime", x1: 574.8, y1: 275.2, x2: 591.9, y2: 313.5, voice: "rhodes", restitution: 0.78, pitchOffset: -3, energy: 0, phase: 0 },
        { id: "rh-b5-2", type: "chime", x1: 622.1, y1: 286.8, x2: 639.2, y2: 325.2, voice: "bell", restitution: 1.14, pitchOffset: -5, energy: 0, phase: 0 },
        { id: "rh-b5-3", type: "chime", x1: 623.3, y1: 446, x2: 651, y2: 414.4, voice: "rhodes", restitution: 0.25, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "rh-b5-4", type: "chime", x1: 574.5, y1: 458.7, x2: 589.8, y2: 419.5, voice: "pluck", restitution: 1.05, pitchOffset: -3, energy: 0, phase: 0 },
        { id: "rh-b7-0", type: "chime", x1: 792.9, y1: 269.6, x2: 833.7, y2: 259.6, voice: "bell", restitution: 0.42, pitchOffset: -3, energy: 0, phase: 0 },
        { id: "rh-b7-1", type: "chime", x1: 750.2, y1: 278.2, x2: 767.3, y2: 239.9, voice: "rhodes", restitution: 1.14, pitchOffset: -5, energy: 0, phase: 0 },
        { id: "rh-b7-2", type: "chime", x1: 751.4, y1: 258.5, x2: 768.5, y2: 296.9, voice: "bell", restitution: 0.25, pitchOffset: -6, energy: 0, phase: 0 },
        { id: "rh-b7-3", type: "chime", x1: 780, y1: 397.1, x2: 826, y2: 377.6, voice: "rhodes", restitution: 0.42, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "rh-b7-4", type: "chime", x1: 757.4, y1: 376, x2: 772.6, y2: 336.9, voice: "pluck", restitution: 0.3, pitchOffset: -6, energy: 0, phase: 0 },
        { id: "rh-b6-0", type: "chime", x1: 968.9, y1: 269.6, x2: 1009.7, y2: 259.6, voice: "bell", restitution: 0.42, pitchOffset: -1, energy: 0, phase: 0 },
        { id: "rh-b6-1", type: "chime", x1: 926.2, y1: 278.2, x2: 943.3, y2: 239.9, voice: "rhodes", restitution: 1.14, pitchOffset: -2, energy: 0, phase: 0 },
        { id: "rh-b6-2", type: "chime", x1: 927.4, y1: 258.5, x2: 944.5, y2: 296.9, voice: "bell", restitution: 0.25, pitchOffset: -3, energy: 0, phase: 0 },
        { id: "rh-b6-3", type: "chime", x1: 956, y1: 397.1, x2: 1002, y2: 377.6, voice: "rhodes", restitution: 0.42, pitchOffset: -4, energy: 0, phase: 0 },
        { id: "rh-b6-4", type: "chime", x1: 933.4, y1: 376, x2: 948.6, y2: 336.9, voice: "pluck", restitution: 0.3, pitchOffset: -6, energy: 0, phase: 0 },
        { id: "rh-b8-0", type: "chime", x1: 1136.8, y1: 271.6, x2: 1177.6, y2: 261.6, voice: "bell", restitution: 0.42, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "rh-b8-1", type: "chime", x1: 1102.2, y1: 278.2, x2: 1119.3, y2: 239.9, voice: "rhodes", restitution: 0.6, pitchOffset: -5, energy: 0, phase: 0 },
        { id: "rh-b8-2", type: "chime", x1: 1105.1, y1: 324.9, x2: 1125.6, y2: 370.6, voice: "bell", restitution: 0.25, pitchOffset: -7, energy: 0, phase: 0 },
        { id: "rh-b8-3", type: "chime", x1: 1170.3, y1: 505, x2: 1178.5, y2: 437.5, voice: "rhodes", restitution: 0.3, pitchOffset: -7, energy: 0, phase: 0 },
      ],
    },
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
