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
