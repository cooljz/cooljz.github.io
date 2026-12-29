(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.DawnMusic = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

  const SCALES = {
    pentatonic: {
      id: 'pentatonic',
      name: '晨光五声',
      subtitle: 'C 大调五声',
      rootMidi: 60, // C4
      intervals: [0, 2, 4, 7, 9],
      octaves: 2.6,
    },
    lydian: {
      id: 'lydian',
      name: '极光 Lydian',
      subtitle: 'F 利底亚',
      rootMidi: 53, // F3
      intervals: [0, 2, 4, 6, 7, 9, 11],
      octaves: 2.6,
    },
    dorian: {
      id: 'dorian',
      name: '午后 Dorian',
      subtitle: 'D 多利亚',
      rootMidi: 62, // D4
      intervals: [0, 2, 3, 5, 7, 9, 10],
      octaves: 2.4,
    },
    hirajoshi: {
      id: 'hirajoshi',
      name: '京都 Hirajoshi',
      subtitle: 'A 平调子',
      rootMidi: 57, // A3
      intervals: [0, 2, 3, 7, 8],
      octaves: 2.6,
    },
    major9: {
      id: 'major9',
      name: '温暖九和弦',
      subtitle: 'C Maj9 分解',
      rootMidi: 48, // C3
      intervals: [0, 4, 7, 11, 14],
      octaves: 3.0,
    },
  };

  const SCALE_ORDER = ['pentatonic', 'lydian', 'dorian', 'hirajoshi', 'major9'];

  function getScale(scaleId) {
    return SCALES[scaleId] || SCALES.pentatonic;
  }

  function getScaleList() {
    return SCALE_ORDER.map((id) => SCALES[id]);
  }

  function getScaleNotes(scaleId, rootOverride) {
    const scale = getScale(scaleId);
    const rootMidi = typeof rootOverride === 'number' && Number.isFinite(rootOverride)
      ? Math.round(rootOverride)
      : scale.rootMidi;
    const maxSpan = Math.round(scale.octaves * 12);
    const notes = [];
    const seen = new Set();

    for (let oct = 0; oct < 5; oct += 1) {
      for (const iv of scale.intervals) {
        const offset = oct * 12 + iv;
        if (offset > maxSpan) continue;
        const midi = Math.max(24, Math.min(108, rootMidi + offset));
        if (!seen.has(midi)) {
          seen.add(midi);
          notes.push(midi);
        }
      }
    }

    notes.sort((a, b) => a - b);
    return notes;
  }

  function lengthToMidi(lengthPx, scaleId, rootOverride, pitchOffset) {
    const notes = getScaleNotes(scaleId, rootOverride);
    const minLen = 40;
    const maxLen = 360;
    const clampedLen = Math.max(minLen, Math.min(maxLen, Number(lengthPx) || minLen));
    // Short bars -> high pitch (end of array); long bars -> low pitch (start of array)
    const ratio = (clampedLen - minLen) / (maxLen - minLen);
    const baseIdx = Math.round((1 - ratio) * (notes.length - 1));
    const offset = Math.round(Number(pitchOffset) || 0);
    const idx = Math.max(0, Math.min(notes.length - 1, baseIdx + offset));
    return notes[idx];
  }

  function midiToFreq(midi) {
    const m = Number.isFinite(midi) ? midi : 60;
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function midiToName(midi) {
    const m = Math.round(Number.isFinite(midi) ? midi : 60);
    const pc = ((m % 12) + 12) % 12;
    const oct = Math.floor(m / 12) - 1;
    return NOTE_NAMES[pc] + String(oct);
  }

  /**
   * Generates an evenly distributed Euclidean rhythm pattern using Bjorklund's algorithm.
   * Returns a boolean array of length `steps`.
   */
  function euclideanPattern(pulses, steps) {
    const s = Math.max(1, Math.min(32, Math.round(Number(steps) || 1)));
    const p = Math.max(0, Math.min(s, Math.round(Number(pulses) || 0)));

    if (p === 0) return new Array(s).fill(false);
    if (p === s) return new Array(s).fill(true);

    let pattern = [];
    for (let i = 0; i < p; i += 1) pattern.push([true]);
    let remainders = [];
    for (let i = 0; i < s - p; i += 1) remainders.push([false]);

    while (remainders.length > 1) {
      const pairs = Math.min(pattern.length, remainders.length);
      const nextPattern = [];
      for (let i = 0; i < pairs; i += 1) {
        nextPattern.push(pattern[i].concat(remainders[i]));
      }
      const nextRemainders = [];
      if (pattern.length > pairs) {
        for (let i = pairs; i < pattern.length; i += 1) nextRemainders.push(pattern[i]);
      } else if (remainders.length > pairs) {
        for (let i = pairs; i < remainders.length; i += 1) nextRemainders.push(remainders[i]);
      }
      pattern = nextPattern;
      remainders = nextRemainders;
    }

    const result = [];
    for (const chunk of pattern) result.push(...chunk);
    for (const chunk of remainders) result.push(...chunk);
    return result.slice(0, s);
  }

  function buildConstellation(recentNotes, width, height) {
    const W = Number(width) || 320;
    const H = Number(height) || 140;
    const padX = 24;
    const padY = 20;
    const list = Array.isArray(recentNotes) ? recentNotes.filter((n) => Number.isFinite(n)) : [];

    if (list.length === 0) {
      return {
        width: W,
        height: H,
        points: [],
        edges: [],
        summary: {
          count: 0,
          uniqueNotes: 0,
          lowName: '—',
          highName: '—',
          dominantName: '—',
        },
      };
    }

    const slice = list.slice(-36);
    const minMidi = Math.min(...slice);
    const maxMidi = Math.max(...slice);
    const span = Math.max(12, maxMidi - minMidi);
    const counts = new Map();
    for (const n of list) {
      const m = Math.round(n);
      counts.set(m, (counts.get(m) || 0) + 1);
    }

    let dominantMidi = slice[0];
    let dominantCount = -1;
    for (const [m, c] of counts.entries()) {
      if (c > dominantCount) {
        dominantCount = c;
        dominantMidi = m;
      }
    }

    const points = slice.map((midi, i) => {
      const t = slice.length === 1 ? 0.5 : i / (slice.length - 1);
      // Slight deterministic harmonic horizontal jitter keeps repeated notes readable
      const jitter = Math.sin(i * 1.7 + midi * 0.37) * 5;
      const x = Math.max(padX, Math.min(W - padX, padX + t * (W - padX * 2) + jitter));
      const normY = (midi - minMidi) / span;
      const y = Math.max(padY, Math.min(H - padY, H - padY - normY * (H - padY * 2)));
      return {
        x: Number(x.toFixed(1)),
        y: Number(y.toFixed(1)),
        midi: Math.round(midi),
        name: midiToName(midi),
        r: Number((2.2 + ((counts.get(Math.round(midi)) || 1) > 2 ? 1.8 : 0.6)).toFixed(1)),
      };
    });

    const edges = [];
    for (let i = 1; i < points.length; i += 1) {
      edges.push({
        x1: points[i - 1].x,
        y1: points[i - 1].y,
        x2: points[i].x,
        y2: points[i].y,
      });
    }

    return {
      width: W,
      height: H,
      points,
      edges,
      summary: {
        count: list.length,
        uniqueNotes: counts.size,
        lowName: midiToName(minMidi),
        highName: midiToName(maxMidi),
        dominantName: midiToName(dominantMidi),
      },
    };
  }

  return {
    SCALES,
    SCALE_ORDER,
    getScale,
    getScaleList,
    getScaleNotes,
    lengthToMidi,
    midiToFreq,
    midiToName,
    euclideanPattern,
    buildConstellation,
  };
});
