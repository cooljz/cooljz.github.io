import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDawnModule } from './load-module.mjs';

const DawnMusic = loadDawnModule('music-theory.js');

test('lengthToMidi maps shorter bars to higher or equal notes monotonically', () => {
	for (const scaleId of DawnMusic.SCALE_ORDER) {
		let prev = Infinity;
		for (let len = 40; len <= 360; len += 16) {
			const midi = DawnMusic.lengthToMidi(len, scaleId);
			assert.ok(midi >= 24 && midi <= 108, `midi out of range for ${scaleId}: ${midi}`);
			assert.ok(midi <= prev, `expected monotonic non-increasing pitch for ${scaleId} at ${len}px`);
			prev = midi;
		}
	}
});

test('lengthToMidi strictly quantizes to active scale intervals', () => {
	const notes = new Set(DawnMusic.getScaleNotes('pentatonic'));
	for (let len = 40; len <= 360; len += 5) {
		const midi = DawnMusic.lengthToMidi(len, 'pentatonic');
		assert.ok(notes.has(midi), `note ${midi} not in pentatonic scale`);
	}
});

test('midiToFreq and midiToName return accurate standard values', () => {
	assert.ok(Math.abs(DawnMusic.midiToFreq(69) - 440) < 1e-6);
	assert.ok(Math.abs(DawnMusic.midiToFreq(60) - 261.625565) < 0.01);
	assert.equal(DawnMusic.midiToName(60), 'C4');
	assert.equal(DawnMusic.midiToName(69), 'A4');
	assert.equal(DawnMusic.midiToName(79), 'G5');
});

test('euclideanPattern distributes pulses evenly', () => {
	const p58 = DawnMusic.euclideanPattern(5, 8);
	assert.equal(p58.length, 8);
	assert.equal(p58.filter(Boolean).length, 5);

	const p38 = DawnMusic.euclideanPattern(3, 8);
	assert.equal(p38.length, 8);
	assert.equal(p38.filter(Boolean).length, 3);

	const p04 = DawnMusic.euclideanPattern(0, 4);
	assert.deepEqual(p04, [false, false, false, false]);

	const p44 = DawnMusic.euclideanPattern(4, 4);
	assert.deepEqual(p44, [true, true, true, true]);
});

test('buildConstellation stays within SVG bounds and summarizes notes', () => {
	const empty = DawnMusic.buildConstellation([], 320, 140);
	assert.equal(empty.points.length, 0);
	assert.equal(empty.summary.count, 0);

	const notes = [60, 62, 64, 67, 69, 72, 67, 64, 67, 74];
	const c = DawnMusic.buildConstellation(notes, 320, 140);
	assert.equal(c.points.length, notes.length);
	assert.equal(c.edges.length, notes.length - 1);
	assert.equal(c.summary.count, notes.length);
	assert.equal(c.summary.dominantName, 'G4');
	for (const pt of c.points) {
		assert.ok(pt.x >= 0 && pt.x <= 320);
		assert.ok(pt.y >= 0 && pt.y <= 140);
	}
});
