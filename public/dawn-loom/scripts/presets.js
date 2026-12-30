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
      name: "晨光织梦",
      subtitle: "双手复调 × 8小节 A/B 乐段 × Fmaj7–G6–Em7–Am9",
      bpm: 92,
      gravity: 0.36,
      scaleId: "lydian",
      reverb: 0.48,
      defaultVoice: "rhodes",
      elements: [
        { id: "em-lh", type: "emitter", x: 244, y: 26, angle: 1.5708, speed: 205, rateDiv: 8, pulses: 1, steps: 1, color: "signal", stepIdx: 0, accum: 2.35 },
        { id: "glh-0", type: "gate", x: 244, y: 90, radius: 19, angleA: -0.48, angleB: 0.48, state: 0, cooldown: 0, energy: 0 },
        { id: "plhL-a", type: "portal", pairId: "plhL", x: 189.5, y: 54.2, radius: 17, exitAngle: 1.5708, energy: 0 },
        { id: "plhL-b", type: "portal", pairId: "plhL", x: 128, y: 114, radius: 14, exitAngle: 1.5708, energy: 0 },
        { id: "plhR-a", type: "portal", pairId: "plhR", x: 298.5, y: 54.2, radius: 17, exitAngle: 1.5708, energy: 0 },
        { id: "plhR-b", type: "portal", pairId: "plhR", x: 360, y: 114, radius: 14, exitAngle: 1.5708, energy: 0 },
        { id: "glh-L", type: "gate", x: 128, y: 224, radius: 19, angleA: -0.085, angleB: 0.085, state: 0, cooldown: 0, energy: 0 },
        { id: "glh-R", type: "gate", x: 360, y: 224, radius: 19, angleA: -0.085, angleB: 0.085, state: 0, cooldown: 0, energy: 0 },
        { id: "em-rh", type: "emitter", x: 836, y: 26, angle: 1.5708, speed: 235, rateDiv: 8, pulses: 1, steps: 1, color: "accent", stepIdx: 0, accum: 2.35 },
        { id: "grh-0", type: "gate", x: 836, y: 88, radius: 19, angleA: -0.48, angleB: 0.48, state: 0, cooldown: 0, energy: 0 },
        { id: "prhL-a", type: "portal", pairId: "prhL", x: 782.7, y: 50.7, radius: 17, exitAngle: 1.5708, energy: 0 },
        { id: "prhL-b", type: "portal", pairId: "prhL", x: 660, y: 28, radius: 14, exitAngle: 1.5708, energy: 0 },
        { id: "prhR-a", type: "portal", pairId: "prhR", x: 889.3, y: 50.7, radius: 17, exitAngle: 1.5708, energy: 0 },
        { id: "prhR-b", type: "portal", pairId: "prhR", x: 1012, y: 28, radius: 14, exitAngle: 1.5708, energy: 0 },
        { id: "grh-L", type: "gate", x: 660, y: 114, radius: 19, angleA: -0.48, angleB: 0.48, state: 0, cooldown: 0, energy: 0 },
        { id: "grh-R", type: "gate", x: 1012, y: 114, radius: 19, angleA: -0.48, angleB: 0.48, state: 0, cooldown: 0, energy: 0 },
        { id: "prhLL-a", type: "portal", pairId: "prhLL", x: 610.6, y: 79.1, radius: 17, exitAngle: 1.5708, energy: 0 },
        { id: "prhLL-b", type: "portal", pairId: "prhLL", x: 572, y: 136, radius: 14, exitAngle: 1.5708, energy: 0 },
        { id: "prhLR-a", type: "portal", pairId: "prhLR", x: 709.4, y: 79.1, radius: 17, exitAngle: 1.5708, energy: 0 },
        { id: "prhLR-b", type: "portal", pairId: "prhLR", x: 748, y: 136, radius: 14, exitAngle: 1.5708, energy: 0 },
        { id: "prhRL-a", type: "portal", pairId: "prhRL", x: 962.6, y: 79.1, radius: 17, exitAngle: 1.5708, energy: 0 },
        { id: "prhRL-b", type: "portal", pairId: "prhRL", x: 924, y: 136, radius: 14, exitAngle: 1.5708, energy: 0 },
        { id: "prhRR-a", type: "portal", pairId: "prhRR", x: 1061.4, y: 79.1, radius: 17, exitAngle: 1.5708, energy: 0 },
        { id: "prhRR-b", type: "portal", pairId: "prhRR", x: 1100, y: 136, radius: 14, exitAngle: 1.5708, energy: 0 },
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
      id: "canon-d-major",
      name: "D大调卡农",
      subtitle: "16小节双段变奏 × 正宗D大调半音 × 棘轮扇形织机",
      bpm: 100,
      gravity: 0,
      noDrag: true,
      scaleId: "lydian",
      reverb: 0.44,
      defaultVoice: "rhodes",
      elements: [
        { id: "em-lh", type: "emitter", x: 255, y: 360, angle: -1.5708, speed: 189, rateDiv: 4, pulses: 1, steps: 1, color: "signal", stepIdx: 0, accum: 0.95, angles: [-1.5708, -0.3142, 0.9425, 2.1991, 3.4557, -1.5708, 3.4557, -0.3142], speeds: [189, 262, 189, 262, 189, 189, 189, 262], angleIdx: 0 },
        { id: "em-rh", type: "emitter", x: 850, y: 360, angle: -1.5708, speed: 189, rateDiv: 4, pulses: 1, steps: 1, color: "accent", stepIdx: 0, accum: 0.95, angles: [-1.5708, -1.1781, -0.7854, -0.3927, 0, 0.3927, 0.7854, 1.1781, 1.5708, 2.0335, 2.3562, 2.8189, 3.1416, 3.6043, 3.927, 4.3897], speeds: [189, 262, 189, 262, 189, 262, 189, 262, 189, 262, 189, 262, 189, 262, 189, 262], angleIdx: 0 },
        { id: "lh-b1-0", type: "chime", x1: 269.8, y1: 273.4, x2: 263.2, y2: 246.2, voice: "marimba", restitution: 1, pitchOffset: 0, fixedMidi: 50, energy: 0, phase: 0 },
        { id: "lh-b1-1", type: "chime", x1: 216.2, y1: 199, x2: 217.8, y2: 227, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 57, energy: 0, phase: 0 },
        { id: "lh-b1-2", type: "chime", x1: 259.3, y1: 174.9, x2: 262.9, y2: 147.1, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 62, energy: 0, phase: 0 },
        { id: "lh-b1-3", type: "chime", x1: 233.7, y1: 87.4, x2: 229.1, y2: 115, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 66, energy: 0, phase: 0 },
        { id: "lh-b2-0", type: "chime", x1: 371.1, y1: 337.9, x2: 394.9, y2: 323.1, voice: "marimba", restitution: 1, pitchOffset: 0, fixedMidi: 57, energy: 0, phase: 0 },
        { id: "lh-b2-1", type: "chime", x1: 446.8, y1: 253.7, x2: 418.9, y2: 251.4, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 64, energy: 0, phase: 0 },
        { id: "lh-b2-2", type: "chime", x1: 485.1, y1: 345.1, x2: 492.3, y2: 318.1, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 69, energy: 0, phase: 0 },
        { id: "lh-b2-3", type: "chime", x1: 397.3, y1: 345.6, x2: 391.4, y2: 373, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 73, energy: 0, phase: 0 },
        { id: "lh-b3-0", type: "chime", x1: 293.9, y1: 438.8, x2: 315.3, y2: 456.9, voice: "marimba", restitution: 1, pitchOffset: 0, fixedMidi: 59, energy: 0, phase: 0 },
        { id: "lh-b3-1", type: "chime", x1: 381, y1: 467.5, x2: 363.3, y2: 445.7, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 66, energy: 0, phase: 0 },
        { id: "lh-b3-2", type: "chime", x1: 360.4, y1: 512.3, x2: 373.7, y2: 536.9, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 71, energy: 0, phase: 0 },
        { id: "lh-b3-3", type: "chime", x1: 432.5, y1: 568.1, x2: 420, y2: 543, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "lh-b4-0", type: "chime", x1: 176.7, y1: 481.7, x2: 198.1, y2: 463.6, voice: "marimba", restitution: 1, pitchOffset: 0, fixedMidi: 54, energy: 0, phase: 0 },
        { id: "lh-b4-1", type: "chime", x1: 109, y1: 480.3, x2: 91.4, y2: 502, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 61, energy: 0, phase: 0 },
        { id: "lh-b4-2", type: "chime", x1: 71, y1: 573.7, x2: 91.4, y2: 592.9, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 66, energy: 0, phase: 0 },
        { id: "lh-b4-3", type: "chime", x1: 182.2, y1: 551.7, x2: 162.7, y2: 531.6, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 69, energy: 0, phase: 0 },
        { id: "lh-b5-0", type: "chime", x1: 144.2, y1: 332.6, x2: 168.1, y2: 347.4, voice: "marimba", restitution: 1, pitchOffset: 0, fixedMidi: 55, energy: 0, phase: 0 },
        { id: "lh-b5-1", type: "chime", x1: 140, y1: 283.5, x2: 113.9, y2: 273.4, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 62, energy: 0, phase: 0 },
        { id: "lh-b5-2", type: "chime", x1: 61.3, y1: 274.9, x2: 49.3, y2: 300.3, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 67, energy: 0, phase: 0 },
        { id: "lh-b5-3", type: "chime", x1: 103.5, y1: 356.2, x2: 116.7, y2: 331.5, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 71, energy: 0, phase: 0 },
        { id: "rh-b1-0", type: "chime", x1: 864.4, y1: 271.5, x2: 858.7, y2: 248.1, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 78, energy: 0, phase: 0 },
        { id: "rh-b1-1", type: "chime", x1: 783.6, y1: 152.7, x2: 788.5, y2: 176.2, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 81, energy: 0, phase: 0 },
        { id: "rh-b2-0", type: "chime", x1: 896.5, y1: 225, x2: 882.3, y2: 244.4, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b2-1", type: "chime", x1: 1022.5, y1: 157.3, x2: 1036, y2: 137.4, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 81, energy: 0, phase: 0 },
        { id: "rh-b3-0", type: "chime", x1: 922.8, y1: 307.5, x2: 935.2, y2: 287, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b3-1", type: "chime", x1: 949.6, y1: 166.5, x2: 936.5, y2: 186.5, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 78, energy: 0, phase: 0 },
        { id: "rh-b4-0", type: "chime", x1: 978.4, y1: 297.5, x2: 954.6, y2: 301.1, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 73, energy: 0, phase: 0 },
        { id: "rh-b4-1", type: "chime", x1: 1115.3, y1: 338.6, x2: 1138.9, y2: 334.1, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 78, energy: 0, phase: 0 },
        { id: "rh-b5-0", type: "chime", x1: 938.5, y1: 374.4, x2: 961.9, y2: 368.7, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 71, energy: 0, phase: 0 },
        { id: "rh-b5-1", type: "chime", x1: 1057.3, y1: 293.6, x2: 1033.8, y2: 298.5, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b6-0", type: "chime", x1: 985, y1: 406.5, x2: 965.6, y2: 392.3, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 69, energy: 0, phase: 0 },
        { id: "rh-b6-1", type: "chime", x1: 1052.7, y1: 532.5, x2: 1072.6, y2: 546, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b7-0", type: "chime", x1: 935.2, y1: 433, x2: 922.8, y2: 412.5, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 71, energy: 0, phase: 0 },
        { id: "rh-b7-1", type: "chime", x1: 936.5, y1: 533.5, x2: 949.6, y2: 553.5, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 79, energy: 0, phase: 0 },
        { id: "rh-b8-0", type: "chime", x1: 882.3, y1: 475.6, x2: 896.5, y2: 495, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 73, energy: 0, phase: 0 },
        { id: "rh-b8-1", type: "chime", x1: 1034.5, y1: 587, x2: 1026.9, y2: 564.2, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b8-2", type: "chime", x1: 989.3, y1: 644.5, x2: 990.4, y2: 668.5, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 81, energy: 0, phase: 0 },
        { id: "rh-b9-0", type: "chime", x1: 858.7, y1: 471.9, x2: 864.4, y2: 448.5, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 78, energy: 0, phase: 0 },
        { id: "rh-b9-1", type: "chime", x1: 812.6, y1: 495, x2: 811.3, y2: 519, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b9-2", type: "chime", x1: 857.6, y1: 570.9, x2: 854.5, y2: 547.1, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b9-3", type: "chime", x1: 824.4, y1: 607, x2: 828.4, y2: 630.7, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 78, energy: 0, phase: 0 },
        { id: "rh-b10-0", type: "chime", x1: 783.9, y1: 460.3, x2: 778.6, y2: 483.7, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b10-1", type: "chime", x1: 800.3, y1: 568.9, x2: 809.8, y2: 546.8, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 73, energy: 0, phase: 0 },
        { id: "rh-b10-2", type: "chime", x1: 720.8, y1: 613.3, x2: 743.5, y2: 621.2, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b10-3", type: "chime", x1: 738.5, y1: 520.5, x2: 715.5, y2: 513.7, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b11-0", type: "chime", x1: 777, y1: 445.2, x2: 797.5, y2: 432.8, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b11-1", type: "chime", x1: 730, y1: 429.3, x2: 710.4, y2: 443.2, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 71, energy: 0, phase: 0 },
        { id: "rh-b11-2", type: "chime", x1: 677.2, y1: 485.2, x2: 687.2, y2: 507, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 73, energy: 0, phase: 0 },
        { id: "rh-b11-3", type: "chime", x1: 766.2, y1: 492.2, x2: 746.6, y2: 478.3, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b12-0", type: "chime", x1: 732.4, y1: 384.2, x2: 712.1, y2: 397, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 73, energy: 0, phase: 0 },
        { id: "rh-b12-1", type: "chime", x1: 667.2, y1: 472.6, x2: 689.5, y2: 463.7, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 69, energy: 0, phase: 0 },
        { id: "rh-b12-2", type: "chime", x1: 579.6, y1: 447.7, x2: 590, y2: 469.4, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 71, energy: 0, phase: 0 },
        { id: "rh-b12-3", type: "chime", x1: 657.7, y1: 394.6, x2: 646.2, y2: 373.5, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 73, energy: 0, phase: 0 },
        { id: "rh-b13-0", type: "chime", x1: 738.1, y1: 368.7, x2: 761.5, y2: 374.4, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 71, energy: 0, phase: 0 },
        { id: "rh-b13-1", type: "chime", x1: 716.2, y1: 324.2, x2: 692.5, y2: 320.1, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 67, energy: 0, phase: 0 },
        { id: "rh-b13-2", type: "chime", x1: 639.3, y1: 326.4, x2: 630.9, y2: 348.9, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 69, energy: 0, phase: 0 },
        { id: "rh-b13-3", type: "chime", x1: 697.2, y1: 394.2, x2: 693.2, y2: 370.6, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 71, energy: 0, phase: 0 },
        { id: "rh-b14-0", type: "chime", x1: 749.7, y1: 293.9, x2: 726.3, y2: 288.6, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 69, energy: 0, phase: 0 },
        { id: "rh-b14-1", type: "chime", x1: 641.1, y1: 310.3, x2: 663.2, y2: 319.8, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 66, energy: 0, phase: 0 },
        { id: "rh-b14-2", type: "chime", x1: 620.5, y1: 242.9, x2: 600.6, y2: 229.5, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 69, energy: 0, phase: 0 },
        { id: "rh-b14-3", type: "chime", x1: 513.5, y1: 221.5, x2: 532.9, y2: 235.6, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b15-0", type: "chime", x1: 764.8, y1: 287, x2: 777.2, y2: 307.5, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 79, energy: 0, phase: 0 },
        { id: "rh-b15-1", type: "chime", x1: 780.9, y1: 238.1, x2: 764.9, y2: 220.2, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 78, energy: 0, phase: 0 },
        { id: "rh-b15-2", type: "chime", x1: 695.5, y1: 216.3, x2: 714.5, y2: 230.9, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b15-3", type: "chime", x1: 663.5, y1: 159.5, x2: 666.5, y2: 183.3, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b16-0", type: "chime", x1: 796.6, y1: 227.6, x2: 798.6, y2: 251.5, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b16-1", type: "chime", x1: 836.3, y1: 169.4, x2: 830, y2: 146.2, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b16-2", type: "chime", x1: 781, y1: 86.5, x2: 757.4, y2: 91.2, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 73, energy: 0, phase: 0 },
        { id: "rh-b16-3", type: "chime", x1: 738.2, y1: 189, x2: 762, y2: 185.5, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
      ],
    },
    {
      id: "amber-waltz",
      name: "琥珀圆舞曲",
      subtitle: "G小调 3/4 拍 × 16小节旋转木马圆舞曲 × 半音导音解决",
      bpm: 124,
      gravity: 0,
      noDrag: true,
      scaleId: "dorian",
      reverb: 0.46,
      defaultVoice: "rhodes",
      elements: [
        { id: "em-lh", type: "emitter", x: 255, y: 360, angle: -1.5708, speed: 172, rateDiv: 6, pulses: 1, steps: 1, color: "signal", stepIdx: 0, accum: 1.202, angles: [-1.5708, -0.6732, 0.2244, 1.122, 2.0196, 2.9172, 3.8148, -1.5708], speeds: [172, 238, 172, 238, 172, 238, 172, 172], angleIdx: 0 },
        { id: "em-rh", type: "emitter", x: 850, y: 360, angle: -1.5708, speed: 172, rateDiv: 6, pulses: 1, steps: 1, color: "accent", stepIdx: 0, accum: 1.202, angles: [-1.5708, -1.1781, -0.7854, -0.3927, 0, 0.3927, 0.7854, 1.1781, 1.5708, 1.9635, 2.3562, 2.7489, 3.1416, 3.5343, 3.927, 4.3197], speeds: [172, 238, 172, 238, 172, 238, 172, 238, 172, 238, 172, 238, 172, 238, 172, 238], angleIdx: 0 },
        { id: "lh-b1-0", type: "chime", x1: 269.6, y1: 283, x2: 263.4, y2: 257.8, voice: "marimba", restitution: 1, pitchOffset: 0, fixedMidi: 55, energy: 0, phase: 0 },
        { id: "lh-b1-1", type: "chime", x1: 204, y1: 187.1, x2: 205.5, y2: 213, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 62, energy: 0, phase: 0 },
        { id: "lh-b1-2", type: "chime", x1: 257.2, y1: 135.9, x2: 259.7, y2: 110, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 70, energy: 0, phase: 0 },
        { id: "lh-b2-0", type: "chime", x1: 344.9, y1: 307, x2: 360.8, y2: 286.4, voice: "marimba", restitution: 1, pitchOffset: 0, fixedMidi: 48, energy: 0, phase: 0 },
        { id: "lh-b2-1", type: "chime", x1: 388.8, y1: 166.6, x2: 372.9, y2: 187.2, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 55, energy: 0, phase: 0 },
        { id: "lh-b2-2", type: "chime", x1: 482.3, y1: 129.8, x2: 497.5, y2: 108.7, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 63, energy: 0, phase: 0 },
        { id: "lh-b3-0", type: "chime", x1: 326.8, y1: 391.4, x2: 352.8, y2: 391, voice: "marimba", restitution: 1, pitchOffset: 0, fixedMidi: 53, energy: 0, phase: 0 },
        { id: "lh-b3-1", type: "chime", x1: 436, y1: 350.7, x2: 411.1, y2: 343.2, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 60, energy: 0, phase: 0 },
        { id: "lh-b3-2", type: "chime", x1: 491.8, y1: 427, x2: 480.4, y2: 403.6, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 63, energy: 0, phase: 0 },
        { id: "lh-b4-0", type: "chime", x1: 318.4, y1: 472.3, x2: 313, y2: 446.8, voice: "marimba", restitution: 1, pitchOffset: 0, fixedMidi: 58, energy: 0, phase: 0 },
        { id: "lh-b4-1", type: "chime", x1: 284.6, y1: 569.6, x2: 294.6, y2: 593.6, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 62, energy: 0, phase: 0 },
        { id: "lh-b4-2", type: "chime", x1: 401.5, y1: 660.8, x2: 388, y2: 638.5, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 69, energy: 0, phase: 0 },
        { id: "lh-b5-0", type: "chime", x1: 218.2, y1: 455.8, x2: 234.8, y2: 435.7, voice: "marimba", restitution: 1, pitchOffset: 0, fixedMidi: 51, energy: 0, phase: 0 },
        { id: "lh-b5-1", type: "chime", x1: 146.6, y1: 470.9, x2: 134, y2: 493.7, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 58, energy: 0, phase: 0 },
        { id: "lh-b5-2", type: "chime", x1: 150.7, y1: 587.3, x2: 159.8, y2: 562.9, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 67, energy: 0, phase: 0 },
        { id: "lh-b6-0", type: "chime", x1: 151, y1: 368.8, x2: 127.7, y2: 380.4, voice: "marimba", restitution: 1, pitchOffset: 0, fixedMidi: 48, energy: 0, phase: 0 },
        { id: "lh-b6-1", type: "chime", x1: 40.5, y1: 466.1, x2: 64.7, y2: 475.5, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 55, energy: 0, phase: 0 },
        { id: "lh-b6-2", type: "chime", x1: 59.7, y1: 341.7, x2: 37.1, y2: 328.8, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 70, energy: 0, phase: 0 },
        { id: "lh-b7-0", type: "chime", x1: 203.9, y1: 300.6, x2: 180.3, y2: 289.7, voice: "marimba", restitution: 1, pitchOffset: 0, fixedMidi: 50, energy: 0, phase: 0 },
        { id: "lh-b7-1", type: "chime", x1: 88, y1: 292, x2: 109.2, y2: 307.1, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 57, energy: 0, phase: 0 },
        { id: "lh-b7-2", type: "chime", x1: 81.1, y1: 218.5, x2: 62.4, y2: 200.4, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 66, energy: 0, phase: 0 },
        { id: "rh-b1-0", type: "chime", x1: 864.4, y1: 282, x2: 858.7, y2: 258.7, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b1-1", type: "chime", x1: 781.4, y1: 149.7, x2: 779.7, y2: 173.6, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 70, energy: 0, phase: 0 },
        { id: "rh-b1-2", type: "chime", x1: 847.8, y1: 110, x2: 855.9, y2: 87.4, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b2-0", type: "chime", x1: 890.9, y1: 238.7, x2: 876.7, y2: 258.1, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 75, energy: 0, phase: 0 },
        { id: "rh-b2-1", type: "chime", x1: 987, y1: 197.3, x2: 997.4, y2: 175.7, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 79, energy: 0, phase: 0 },
        { id: "rh-b2-2", type: "chime", x1: 976.3, y1: 51.3, x2: 969.3, y2: 74.3, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 75, energy: 0, phase: 0 },
        { id: "rh-b3-0", type: "chime", x1: 915.5, y1: 282.3, x2: 895, y2: 294.7, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 72, energy: 0, phase: 0 },
        { id: "rh-b3-1", type: "chime", x1: 1031.5, y1: 277.9, x2: 1047.3, y2: 259.8, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 69, energy: 0, phase: 0 },
        { id: "rh-b3-2", type: "chime", x1: 1040.6, y1: 162.5, x2: 1027.7, y2: 182.8, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 72, energy: 0, phase: 0 },
        { id: "rh-b4-0", type: "chime", x1: 964.6, y1: 303.1, x2: 940.9, y2: 306.8, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b4-1", type: "chime", x1: 1061.9, y1: 341.9, x2: 1084.6, y2: 333.9, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 77, energy: 0, phase: 0 },
        { id: "rh-b4-2", type: "chime", x1: 1157.6, y1: 231.1, x2: 1136.4, y2: 242.3, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b5-0", type: "chime", x1: 951.3, y1: 351.3, x2: 928, y2: 345.6, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 79, energy: 0, phase: 0 },
        { id: "rh-b5-1", type: "chime", x1: 998, y1: 409.6, x2: 1022, y2: 410.9, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 77, energy: 0, phase: 0 },
        { id: "rh-b5-2", type: "chime", x1: 1099, y1: 355.4, x2: 1075.1, y2: 357.7, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 75, energy: 0, phase: 0 },
        { id: "rh-b6-0", type: "chime", x1: 971.3, y1: 400.9, x2: 951.9, y2: 386.7, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b6-1", type: "chime", x1: 1053.6, y1: 547.5, x2: 1077.6, y2: 547.5, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 72, energy: 0, phase: 0 },
        { id: "rh-b6-2", type: "chime", x1: 1146.8, y1: 432, x2: 1124.1, y2: 439.7, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 70, energy: 0, phase: 0 },
        { id: "rh-b7-0", type: "chime", x1: 927.7, y1: 425.5, x2: 915.3, y2: 405, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 69, energy: 0, phase: 0 },
        { id: "rh-b7-1", type: "chime", x1: 919.6, y1: 499.7, x2: 935.6, y2: 517.6, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 72, energy: 0, phase: 0 },
        { id: "rh-b7-2", type: "chime", x1: 1029.3, y1: 532.8, x2: 1010.8, y2: 517.6, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 78, energy: 0, phase: 0 },
        { id: "rh-b8-0", type: "chime", x1: 876.5, y1: 463.1, x2: 892, y2: 481.4, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 79, energy: 0, phase: 0 },
        { id: "rh-b8-1", type: "chime", x1: 1105.5, y1: 587.5, x2: 1089.4, y2: 569.7, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b9-0", type: "chime", x1: 835.6, y1: 438, x2: 841.3, y2: 461.3, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 82, energy: 0, phase: 0 },
        { id: "rh-b9-1", type: "chime", x1: 900.9, y1: 532, x2: 899.6, y2: 508, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 81, energy: 0, phase: 0 },
        { id: "rh-b9-2", type: "chime", x1: 847.7, y1: 585.1, x2: 845.4, y2: 609, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 79, energy: 0, phase: 0 },
        { id: "rh-b10-0", type: "chime", x1: 809.1, y1: 481.3, x2: 823.3, y2: 461.9, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 79, energy: 0, phase: 0 },
        { id: "rh-b10-1", type: "chime", x1: 664.7, y1: 561.8, x2: 660.6, y2: 585.4, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 75, energy: 0, phase: 0 },
        { id: "rh-b10-2", type: "chime", x1: 745.6, y1: 685.5, x2: 742.5, y2: 661.7, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 79, energy: 0, phase: 0 },
        { id: "rh-b11-0", type: "chime", x1: 784.5, y1: 437.7, x2: 805, y2: 425.3, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 81, energy: 0, phase: 0 },
        { id: "rh-b11-1", type: "chime", x1: 710.3, y1: 429.6, x2: 692.4, y2: 445.6, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 79, energy: 0, phase: 0 },
        { id: "rh-b11-2", type: "chime", x1: 662.3, y1: 512.2, x2: 665.5, y2: 536, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 77, energy: 0, phase: 0 },
        { id: "rh-b12-0", type: "chime", x1: 735.4, y1: 416.9, x2: 759.1, y2: 413.2, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 77, energy: 0, phase: 0 },
        { id: "rh-b12-1", type: "chime", x1: 576.3, y1: 371.7, x2: 556.7, y2: 385.5, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b12-2", type: "chime", x1: 546, y1: 516.3, x2: 560.7, y2: 497.4, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 77, energy: 0, phase: 0 },
        { id: "rh-b13-0", type: "chime", x1: 748.7, y1: 368.7, x2: 772, y2: 374.4, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 79, energy: 0, phase: 0 },
        { id: "rh-b13-1", type: "chime", x1: 702, y1: 310.4, x2: 678, y2: 309.1, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 82, energy: 0, phase: 0 },
        { id: "rh-b13-2", type: "chime", x1: 609.6, y1: 334.9, x2: 595.1, y2: 354, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 79, energy: 0, phase: 0 },
        { id: "rh-b14-0", type: "chime", x1: 728.7, y1: 319.1, x2: 748.1, y2: 333.3, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 75, energy: 0, phase: 0 },
        { id: "rh-b14-1", type: "chime", x1: 648.2, y1: 174.7, x2: 624.6, y2: 170.6, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 72, energy: 0, phase: 0 },
        { id: "rh-b14-2", type: "chime", x1: 520.8, y1: 251.6, x2: 544.3, y2: 256.3, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 75, energy: 0, phase: 0 },
        { id: "rh-b15-0", type: "chime", x1: 772.3, y1: 294.5, x2: 784.7, y2: 315, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b15-1", type: "chime", x1: 780.4, y1: 220.3, x2: 764.4, y2: 202.4, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 78, energy: 0, phase: 0 },
        { id: "rh-b15-2", type: "chime", x1: 670.7, y1: 187.2, x2: 689.2, y2: 202.4, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 81, energy: 0, phase: 0 },
        { id: "rh-b16-0", type: "chime", x1: 793.1, y1: 245.4, x2: 796.8, y2: 269.1, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 79, energy: 0, phase: 0 },
        { id: "rh-b16-1", type: "chime", x1: 819.4, y1: 66.6, x2: 805.1, y2: 85.9, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 74, energy: 0, phase: 0 },
        { id: "rh-b16-2", type: "chime", x1: 933.8, y1: 56.3, x2: 944.5, y2: 34.8, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 70, energy: 0, phase: 0 },
      ],
    },
    {
      id: "kyoto-rain",
      name: "京都夜雨",
      subtitle: "A 平调子 × 古筝拨弦与玻璃钟 × 木鱼雨滴三声部",
      bpm: 82,
      gravity: 0,
      noDrag: true,
      scaleId: "hirajoshi",
      reverb: 0.56,
      defaultVoice: "pluck",
      elements: [
        { id: "em-lh", type: "emitter", x: 225, y: 360, angle: -1.5708, speed: 154, rateDiv: 8, pulses: 1, steps: 1, color: "signal", stepIdx: 0, accum: 2.677, angles: [-1.5708, 0, 1.5708, 3.1416], speeds: [154, 214, 154, 214], angleIdx: 0 },
        { id: "em-perc", type: "emitter", x: 530, y: 54, angle: 1.3458, speed: 132, rateDiv: 8, pulses: 1, steps: 1, color: "ink", stepIdx: 0, accum: 2.677, angles: [1.3458, 1.5008, 1.3458, 1.7258], speeds: [132, 183, 132, 132], angleIdx: 0 },
        { id: "em-rh", type: "emitter", x: 900, y: 360, angle: -1.5708, speed: 154, rateDiv: 8, pulses: 1, steps: 1, color: "accent", stepIdx: 0, accum: 2.677, angles: [-1.5708, -0.7854, 0, 0.7854, 1.5708, 2.3562, 3.1116, 3.927], speeds: [154, 214, 154, 214, 154, 214, 154, 214], angleIdx: 0 },
        { id: "lh-b1-0", type: "chime", x1: 239.8, y1: 288.1, x2: 233.2, y2: 260.9, voice: "marimba", restitution: 1, pitchOffset: 0, fixedMidi: 57, energy: 0, phase: 0 },
        { id: "lh-b1-1", type: "chime", x1: 160.4, y1: 164, x2: 161.9, y2: 192, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 64, energy: 0, phase: 0 },
        { id: "lh-b1-2", type: "chime", x1: 226.1, y1: 58.8, x2: 198.3, y2: 62.3, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 69, energy: 0, phase: 0 },
        { id: "lh-b1-3", type: "chime", x1: 267.6, y1: 178, x2: 295.2, y2: 173.1, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 72, energy: 0, phase: 0 },
        { id: "lh-b2-0", type: "chime", x1: 327.1, y1: 377.4, x2: 351, y2: 362.8, voice: "marimba", restitution: 1, pitchOffset: 0, fixedMidi: 53, energy: 0, phase: 0 },
        { id: "lh-b2-1", type: "chime", x1: 415.1, y1: 235, x2: 416.4, y2: 207, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 60, energy: 0, phase: 0 },
        { id: "lh-b2-2", type: "chime", x1: 362.9, y1: 68.1, x2: 336.3, y2: 59.4, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 65, energy: 0, phase: 0 },
        { id: "lh-b2-3", type: "chime", x1: 211.5, y1: 139.7, x2: 195.4, y2: 162.6, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 69, energy: 0, phase: 0 },
        { id: "lh-b3-0", type: "chime", x1: 210.2, y1: 431.9, x2: 216.8, y2: 459.1, voice: "marimba", restitution: 1, pitchOffset: 0, fixedMidi: 52, energy: 0, phase: 0 },
        { id: "lh-b3-1", type: "chime", x1: 289.6, y1: 556, x2: 288.1, y2: 528, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 59, energy: 0, phase: 0 },
        { id: "lh-b3-2", type: "chime", x1: 223.9, y1: 661.2, x2: 251.7, y2: 657.7, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 64, energy: 0, phase: 0 },
        { id: "lh-b3-3", type: "chime", x1: 182.4, y1: 542, x2: 154.8, y2: 546.9, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 71, energy: 0, phase: 0 },
        { id: "lh-b4-0", type: "chime", x1: 99, y1: 362.8, x2: 122.9, y2: 377.4, voice: "marimba", restitution: 1, pitchOffset: 0, fixedMidi: 57, energy: 0, phase: 0 },
        { id: "lh-b4-1", type: "chime", x1: 44.3, y1: 202.2, x2: 28.4, y2: 225.2, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 64, energy: 0, phase: 0 },
        { id: "lh-b4-2", type: "chime", x1: 272, y1: 262.6, x2: 297.3, y2: 250.6, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 72, energy: 0, phase: 0 },
        { id: "perc-b1-0", type: "bumper", x: 612.8, y: 315.1, radius: 16, boost: 1, sound: "wood", energy: 0 },
        { id: "perc-b2-0", type: "bumper", x: 573.5, y: 353.7, radius: 16, boost: 1, sound: "rim", energy: 0 },
        { id: "perc-b4-0", type: "bumper", x: 454.3, y: 425.4, radius: 16, boost: 1, sound: "rim", energy: 0 },
        { id: "rh-b1-0", type: "chime", x1: 914.6, y1: 287.1, x2: 908.4, y2: 261.9, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b1-1", type: "chime", x1: 816, y1: 110.8, x2: 806, y2: 134.8, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 77, energy: 0, phase: 0 },
        { id: "rh-b1-2", type: "chime", x1: 892.3, y1: 104.8, x2: 868.4, y2: 94.7, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b1-3", type: "chime", x1: 914.3, y1: 223.3, x2: 940.3, y2: 222.6, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 72, energy: 0, phase: 0 },
        { id: "rh-b2-0", type: "chime", x1: 979.7, y1: 301, x2: 993.2, y2: 278.8, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 71, energy: 0, phase: 0 },
        { id: "rh-b2-1", type: "chime", x1: 1057.4, y1: 45.6, x2: 1031.9, y2: 50.5, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 72, energy: 0, phase: 0 },
        { id: "rh-b2-2", type: "chime", x1: 1131.4, y1: 190.5, x2: 1157.1, y2: 194.6, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 69, energy: 0, phase: 0 },
        { id: "rh-b3-0", type: "chime", x1: 998.1, y1: 351.6, x2: 972.9, y2: 345.4, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b3-1", type: "chime", x1: 1072.5, y1: 426.4, x2: 1097.9, y2: 420.8, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 72, energy: 0, phase: 0 },
        { id: "rh-b3-2", type: "chime", x1: 1161.4, y1: 336.5, x2: 1164, y2: 310.6, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 71, energy: 0, phase: 0 },
        { id: "rh-b3-3", type: "chime", x1: 1072.9, y1: 153.1, x2: 1061, y2: 176.3, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b4-0", type: "chime", x1: 993.2, y1: 441.2, x2: 979.7, y2: 419, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 69, energy: 0, phase: 0 },
        { id: "rh-b4-1", type: "chime", x1: 1030.4, y1: 666.3, x2: 1054.4, y2: 676.2, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 71, energy: 0, phase: 0 },
        { id: "rh-b4-2", type: "chime", x1: 1125, y1: 639, x2: 1130.5, y2: 613.6, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 72, energy: 0, phase: 0 },
        { id: "rh-b4-3", type: "chime", x1: 1034.6, y1: 491.2, x2: 1009.1, y2: 486.5, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b5-0", type: "chime", x1: 885.4, y1: 432.9, x2: 891.6, y2: 458.1, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 81, energy: 0, phase: 0 },
        { id: "rh-b5-1", type: "chime", x1: 984, y1: 609.2, x2: 994, y2: 585.2, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 77, energy: 0, phase: 0 },
        { id: "rh-b5-2", type: "chime", x1: 906.9, y1: 612.2, x2: 928.7, y2: 626.3, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b5-3", type: "chime", x1: 903.1, y1: 481.5, x2: 895.4, y2: 506.3, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 72, energy: 0, phase: 0 },
        { id: "rh-b5-4", type: "chime", x1: 962, y1: 444.7, x2: 936.1, y2: 442.5, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b6-0", type: "chime", x1: 818.8, y1: 453.2, x2: 841, y2: 439.7, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 77, energy: 0, phase: 0 },
        { id: "rh-b6-1", type: "chime", x1: 674, y1: 465.8, x2: 656.9, y2: 485.4, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b6-2", type: "chime", x1: 631.1, y1: 639.2, x2: 651.6, y2: 655.1, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 72, energy: 0, phase: 0 },
        { id: "rh-b6-3", type: "chime", x1: 809.6, y1: 574.4, x2: 789.9, y2: 557.4, voice: "rhodes", restitution: 1, pitchOffset: 0, fixedMidi: 69, energy: 0, phase: 0 },
        { id: "rh-b7-0", type: "chime", x1: 802.2, y1: 371.4, x2: 827.6, y2: 376.8, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 71, energy: 0, phase: 0 },
        { id: "rh-b7-1", type: "chime", x1: 722.8, y1: 297.3, x2: 699.2, y2: 308, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b7-2", type: "chime", x1: 670.8, y1: 412.8, x2: 677.9, y2: 437.8, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 77, energy: 0, phase: 0 },
        { id: "rh-b7-3", type: "chime", x1: 779.4, y1: 512.2, x2: 781.9, y2: 486.4, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 76, energy: 0, phase: 0 },
        { id: "rh-b8-0", type: "chime", x1: 806.8, y1: 278.8, x2: 820.3, y2: 301, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 72, energy: 0, phase: 0 },
        { id: "rh-b8-1", type: "chime", x1: 769.6, y1: 53.7, x2: 745.6, y2: 43.8, voice: "pluck", restitution: 1, pitchOffset: 0, fixedMidi: 71, energy: 0, phase: 0 },
        { id: "rh-b8-2", type: "chime", x1: 668.4, y1: 104.6, x2: 693.6, y2: 110.8, voice: "bell", restitution: 1, pitchOffset: 0, fixedMidi: 69, energy: 0, phase: 0 },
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
      const out = {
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
      if (isNum(el.fixedMidi)) {
        out.fixedMidi = Math.max(24, Math.min(108, Math.round(el.fixedMidi)));
      }
      return out;
    }
    if (el.type === 'emitter') {
      if (!isNum(el.x) || !isNum(el.y)) return null;
      const out = {
        id,
        type: 'emitter',
        x: Math.round(el.x * 10) / 10,
        y: Math.round(el.y * 10) / 10,
        angle: isNum(el.angle) ? Math.round(el.angle * 10000) / 10000 : Math.PI / 2,
        speed: isNum(el.speed) ? Math.max(10, Math.min(600, Math.round(el.speed * 10) / 10)) : 120,
        rateDiv: isNum(el.rateDiv) ? Math.max(1, Math.min(8, Math.round(el.rateDiv))) : 2,
        pulses: isNum(el.pulses) ? Math.max(0, Math.min(16, Math.round(el.pulses))) : 4,
        steps: isNum(el.steps) ? Math.max(1, Math.min(16, Math.round(el.steps))) : 8,
        color: ['accent', 'signal', 'ink'].includes(el.color) ? el.color : 'accent',
        stepIdx: 0,
        accum: isNum(el.accum) ? Math.max(0, Math.min(10, Math.round(el.accum * 1000) / 1000)) : 0.8,
      };
      if (Array.isArray(el.angles) && el.angles.length > 0) {
        const cleanAngles = el.angles
          .slice(0, 32)
          .filter(isNum)
          .map((a) => Math.round(a * 10000) / 10000);
        if (cleanAngles.length > 0) {
          out.angles = cleanAngles;
          out.angleIdx = 0;
          out.angle = cleanAngles[0];
        }
      }
      if (Array.isArray(el.speeds) && el.speeds.length > 0) {
        const cleanSpeeds = el.speeds
          .slice(0, 32)
          .filter(isNum)
          .map((s) => Math.max(10, Math.min(600, Math.round(s * 10) / 10)));
        if (cleanSpeeds.length > 0) {
          out.speeds = cleanSpeeds;
        }
      }
      return out;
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
        ? scene.elements.slice(0, 180).map((el, i) => sanitizeElement(el, i)).filter(Boolean)
        : [],
    };
    if (scene.noDrag) clean.noDrag = true;
    return toBase64Url(JSON.stringify(clean));
  }

  function deserializeScene(encoded) {
    if (typeof encoded !== 'string' || !encoded.trim() || encoded.length > 48000) {
      return null;
    }
    try {
      const json = fromBase64Url(encoded.trim());
      const parsed = JSON.parse(json);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.elements)) {
        return null;
      }
      const elements = parsed.elements
        .slice(0, 180)
        .map((el, i) => sanitizeElement(el, i))
        .filter(Boolean);
      return {
        id: 'shared',
        name: typeof parsed.name === 'string' ? parsed.name.slice(0, 48) : '分享场景',
        subtitle: '来自 URL 链接',
        bpm: isNum(parsed.bpm) ? Math.max(40, Math.min(220, Math.round(parsed.bpm))) : 100,
        gravity: isNum(parsed.gravity) ? Math.max(0, Math.min(2.5, parsed.gravity)) : 1.0,
        noDrag: Boolean(parsed.noDrag),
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
