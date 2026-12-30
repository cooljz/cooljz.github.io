import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDawnModule } from './load-module.mjs';

const DawnPresets = loadDawnModule('presets.js');
const DawnPhysics = loadDawnModule('math-physics.js');

test('every non-blank preset produces rich musical events with bounded marbles and no NaNs', () => {
	for (const preset of DawnPresets.PRESETS) {
		if (preset.id === 'blank') continue;
		const scene = DawnPresets.getPreset(preset.id);
		const state = {
			elements: scene.elements,
			marbles: [],
			time: 0,
			nextMarbleId: 1,
		};
		let noteCount = 0;
		const uniqueChimes = new Set();
		let maxMarbles = 0;

		for (let tick = 0; tick < 1200; tick += 1) {
			const res = DawnPhysics.stepWorld(state, 1 / 60, {
				bpm: scene.bpm,
				gravity: scene.gravity,
				noDrag: Boolean(scene.noDrag),
				scaleId: scene.scaleId,
			});
			maxMarbles = Math.max(maxMarbles, state.marbles.length);
			assert.ok(state.marbles.length <= DawnPhysics.MAX_MARBLES, `${preset.id} exceeded MAX_MARBLES`);
			for (const m of state.marbles) {
				assert.ok(Number.isFinite(m.x) && Number.isFinite(m.y), `${preset.id} produced NaN coordinates`);
			}
			for (const ev of res.events) {
				if (ev.kind === 'chime') {
					noteCount += 1;
					uniqueChimes.add(ev.elementId);
				}
			}
		}

		assert.ok(noteCount >= 15, `${preset.id} expected >= 15 chime events in 20s, got ${noteCount}`);
		assert.ok(uniqueChimes.size >= 3, `${preset.id} expected >= 3 distinct chimes struck, got ${uniqueChimes.size}`);
		console.log(`preset ${preset.id}: ${noteCount} chime hits across ${uniqueChimes.size} chimes (peak ${maxMarbles} marbles)`);
	}
});

test('serializeScene / deserializeScene round-trips cleanly and rejects malformed hashes', () => {
	const original = DawnPresets.getPreset('dawn-0647');
	const encoded = DawnPresets.serializeScene(original);
	const decoded = DawnPresets.deserializeScene(encoded);

	assert.ok(decoded, 'decoded scene should not be null');
	assert.equal(decoded.bpm, original.bpm);
	assert.equal(decoded.scaleId, original.scaleId);
	assert.equal(decoded.elements.length, original.elements.length);
	assert.equal(decoded.elements[0].type, original.elements[0].type);

	assert.equal(DawnPresets.deserializeScene(''), null);
	assert.equal(DawnPresets.deserializeScene('!!!not-base64!!!'), null);
	assert.equal(DawnPresets.deserializeScene('e30='), null);
});

test('serializeScene / deserializeScene preserves ratchet angles, speeds, accum, fixedMidi, and noDrag', () => {
	const original = DawnPresets.getPreset('canon-d-major');
	const encoded = DawnPresets.serializeScene(original);
	const decoded = DawnPresets.deserializeScene(encoded);

	assert.ok(decoded, 'decoded ratchet scene should not be null');
	assert.equal(decoded.noDrag, true);
	assert.equal(decoded.elements.length, original.elements.length);
	const origEm = original.elements.find((e) => e.type === 'emitter');
	const decEm = decoded.elements.find((e) => e.type === 'emitter');
	assert.deepEqual(decEm.angles, origEm.angles);
	assert.deepEqual(decEm.speeds, origEm.speeds);
	assert.equal(decEm.accum, origEm.accum);
	const origCh = original.elements.find((e) => e.type === 'chime');
	const decCh = decoded.elements.find((e) => e.type === 'chime');
	assert.equal(decCh.fixedMidi, origCh.fixedMidi);
});

test('compiled showpiece presets have zero cross-track stray collisions', () => {
	for (const id of ['canon-d-major', 'amber-waltz', 'kyoto-rain']) {
		const scene = DawnPresets.getPreset(id);
		const state = { elements: scene.elements, marbles: [], time: 0, nextMarbleId: 1 };
		const owner = new Map();
		for (let tick = 0; tick < 1800; tick += 1) {
			const res = DawnPhysics.stepWorld(state, 1 / 60, {
				bpm: scene.bpm,
				gravity: scene.gravity,
				noDrag: Boolean(scene.noDrag),
				scaleId: scene.scaleId,
			});
			for (const ev of res.events) {
				if (ev.kind === 'spawn') owner.set(ev.marbleId, ev.elementId.replace(/^em-/, ''));
				if (ev.kind === 'chime' || ev.kind === 'bumper') {
					const mTrack = owner.get(ev.marbleId);
					const elTrack = ev.elementId.split('-')[0];
					assert.equal(mTrack, elTrack, `${id}: marble from ${mTrack} strayed into ${ev.elementId} at t=${state.time.toFixed(2)}s`);
				}
			}
		}
	}
});
