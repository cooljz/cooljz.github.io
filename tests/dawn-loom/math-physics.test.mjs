import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDawnModule } from './load-module.mjs';

const DawnPhysics = loadDawnModule('math-physics.js');

test('chime collision reflects marble and emits chime event', () => {
	const state = {
		elements: [
			{ id: 'c1', type: 'chime', x1: 100, y1: 300, x2: 300, y2: 300, voice: 'bell', restitution: 0.9, pitchOffset: 0, energy: 0, phase: 0 },
		],
		marbles: [],
		time: 0,
		nextMarbleId: 1,
	};
	DawnPhysics.createMarble(state, { x: 200, y: 280, vx: 0, vy: 220, color: 'accent' });

	let hit = null;
	for (let i = 0; i < 30; i += 1) {
		const res = DawnPhysics.stepWorld(state, 1 / 60, { bpm: 100, gravity: 1.0, scaleId: 'pentatonic' });
		const ev = res.events.find((e) => e.kind === 'chime');
		if (ev) {
			hit = ev;
			break;
		}
	}
	assert.ok(hit, 'expected chime collision event');
	assert.equal(hit.elementId, 'c1');
	assert.equal(hit.voice, 'bell');
	assert.ok(state.marbles[0].vy < 0, 'marble should bounce upward after hitting horizontal chime');
});

test('bumper collision boosts marble speed and emits percussion event', () => {
	const state = {
		elements: [
			{ id: 'b1', type: 'bumper', x: 200, y: 200, radius: 24, boost: 1.4, sound: 'wood', energy: 0 },
		],
		marbles: [],
		time: 0,
		nextMarbleId: 1,
	};
	DawnPhysics.createMarble(state, { x: 200, y: 160, vx: 0, vy: 200 });

	let ev = null;
	for (let i = 0; i < 20; i += 1) {
		const res = DawnPhysics.stepWorld(state, 1 / 60, { bpm: 100, gravity: 0, scaleId: 'pentatonic' });
		ev = res.events.find((e) => e.kind === 'bumper');
		if (ev) break;
	}
	assert.ok(ev, 'expected bumper event');
	assert.equal(ev.sound, 'wood');
	assert.ok(Math.hypot(state.marbles[0].vx, state.marbles[0].vy) > 200);
});

test('gravity well stays numerically stable at exact center r = 0', () => {
	const state = {
		elements: [
			{ id: 'w1', type: 'well', x: 400, y: 400, radius: 24, strength: 300000, mode: 'attract' },
		],
		marbles: [],
		time: 0,
		nextMarbleId: 1,
	};
	DawnPhysics.createMarble(state, { x: 400, y: 400, vx: 50, vy: 0 });
	for (let i = 0; i < 60; i += 1) {
		DawnPhysics.stepWorld(state, 1 / 60, { gravity: 0 });
	}
	const m = state.marbles[0];
	assert.ok(m, 'marble should remain alive');
	assert.ok(Number.isFinite(m.x) && Number.isFinite(m.y));
	assert.ok(Number.isFinite(m.vx) && Number.isFinite(m.vy));
});

test('alternating gate flips state on collision', () => {
	const gate = { id: 'g1', type: 'gate', x: 300, y: 200, radius: 40, angleA: 0.35, angleB: -0.35, state: 0, cooldown: 0, energy: 0 };
	const state = { elements: [gate], marbles: [], time: 0, nextMarbleId: 1 };
	DawnPhysics.createMarble(state, { x: 300, y: 165, vx: 0, vy: 180 });

	let flipped = false;
	for (let i = 0; i < 30; i += 1) {
		const res = DawnPhysics.stepWorld(state, 1 / 60, { gravity: 1 });
		if (res.events.some((e) => e.kind === 'gate')) {
			flipped = true;
			break;
		}
	}
	assert.ok(flipped, 'expected gate event');
	assert.equal(gate.state, 1, 'gate should toggle from 0 to 1');
});

test('portal teleports marble to pair without infinite ping-pong', () => {
	const state = {
		elements: [
			{ id: 'pa', type: 'portal', pairId: 'p1', x: 200, y: 300, radius: 24, exitAngle: 0, energy: 0 },
			{ id: 'pb', type: 'portal', pairId: 'p1', x: 700, y: 150, radius: 24, exitAngle: 0, energy: 0 },
		],
		marbles: [],
		time: 0,
		nextMarbleId: 1,
	};
	DawnPhysics.createMarble(state, { x: 160, y: 300, vx: 260, vy: 0 });

	let portalHits = 0;
	for (let i = 0; i < 30; i += 1) {
		const res = DawnPhysics.stepWorld(state, 1 / 60, { gravity: 0 });
		portalHits += res.events.filter((e) => e.kind === 'portal').length;
	}
	assert.equal(portalHits, 1, 'expected exactly one teleport due to cooldown');
	assert.ok(state.marbles[0].x > 700, 'marble should exit to the right of paired portal');
});

test('fixedMidi locks chime pitch independently of segment length and supports chromatics', () => {
	const chime = { id: 'c-lock', type: 'chime', x1: 100, y1: 100, x2: 124, y2: 100, voice: 'bell', fixedMidi: 66 };
	assert.equal(DawnPhysics.computeChimeMidi(chime, 'pentatonic'), 66);
});

test('ratchet emitter cycles through angles and speeds deterministically', () => {
	const state = {
		elements: [
			{
				id: 'em-r',
				type: 'emitter',
				x: 400,
				y: 100,
				angle: 1.0,
				angles: [1.0, 1.5, 2.0],
				speeds: [180, 240, 300],
				angleIdx: 0,
				speed: 200,
				rateDiv: 1,
				pulses: 1,
				steps: 1,
				accum: 0.9,
			},
		],
		marbles: [],
		time: 0,
		nextMarbleId: 1,
	};
	const m1 = DawnPhysics.spawnFromEmitter(state, state.elements[0]);
	const m2 = DawnPhysics.spawnFromEmitter(state, state.elements[0]);
	const m3 = DawnPhysics.spawnFromEmitter(state, state.elements[0]);
	const m4 = DawnPhysics.spawnFromEmitter(state, state.elements[0]);
	assert.ok(Math.abs(Math.hypot(m1.vx, m1.vy) - 180) < 0.01);
	assert.ok(Math.abs(Math.hypot(m2.vx, m2.vy) - 240) < 0.01);
	assert.ok(Math.abs(Math.hypot(m3.vx, m3.vy) - 300) < 0.01);
	assert.ok(Math.abs(Math.hypot(m4.vx, m4.vy) - 180) < 0.01);
});

test('gate cooldown prevents double collision with flipped blade', () => {
	const gate = { id: 'g-wide', type: 'gate', x: 600, y: 120, radius: 26, angleA: -0.75, angleB: 0.75, state: 0, cooldown: 0, energy: 0 };
	const state = { elements: [gate], marbles: [], time: 0, nextMarbleId: 1 };
	DawnPhysics.createMarble(state, { x: 600, y: 70, vx: 0, vy: 360 });
	for (let i = 0; i < 12; i += 1) {
		DawnPhysics.stepWorld(state, 1 / 60, { gravity: 0.5 });
	}
	assert.equal(gate.state, 1, 'gate should flip once');
	assert.ok(state.marbles[0].vx < -200, `expected clean leftward deflection, got vx=${state.marbles[0].vx}`);
});

test('noDrag mode preserves exact constant speed in zero gravity and predictTrajectories emits beat dots', () => {
	const state = {
		elements: [
			{ id: 'em-nd', type: 'emitter', x: 100, y: 100, angle: 0, speed: 200, rateDiv: 2, pulses: 1, steps: 1, accum: 0 },
		],
		marbles: [],
		time: 0,
		nextMarbleId: 1,
	};
	DawnPhysics.createMarble(state, { x: 100, y: 100, vx: 200, vy: 0 });
	for (let i = 0; i < 60; i += 1) {
		DawnPhysics.stepWorld(state, 1 / 60, { gravity: 0, noDrag: true, disableEmitters: true });
	}
	assert.ok(Math.abs(state.marbles[0].vx - 200) < 1e-6);
	assert.ok(Math.abs(state.marbles[0].x - 300) < 1e-3);

	const paths = DawnPhysics.predictTrajectories(state.elements, { bpm: 120, gravity: 0, noDrag: true }, { durationSec: 1.2 });
	assert.equal(paths.length, 1);
	assert.ok(paths[0].beats.length >= 4, 'expected half-beat markers along predicted path');
});
