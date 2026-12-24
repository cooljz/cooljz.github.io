function hashString(input: string): number {
	let h = 2166136261;
	for (let i = 0; i < input.length; i++) {
		h ^= input.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}

function seededRandom(seed: number) {
	let s = seed || 1;
	return () => {
		s = (s + 0x6d2b79f5) | 0;
		let t = Math.imul(s ^ (s >>> 15), 1 | s);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function escapeXml(str: string): string {
	return str
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');
}

function wrapLines(text: string, maxWeight: number, maxLines: number): string[] {
	// Tokenize into ASCII words/punctuation vs individual CJK characters so English words never split mid-word
	const tokens = text.match(/[A-Za-z0-9._:/-]+|\s+|./g) || [];
	const lines: string[] = [];
	let current = '';
	let weight = 0;

	const tokenWeight = (tok: string) => {
		let sum = 0;
		for (const ch of tok) {
			sum += ch.charCodeAt(0) > 255 ? 2.0 : 1.05;
		}
		return sum;
	};

	for (const tok of tokens) {
		const w = tokenWeight(tok);
		if (weight + w > maxWeight && current.trim().length > 0) {
			lines.push(current.trim());
			if (lines.length >= maxLines) break;
			current = tok.trimStart();
			weight = tokenWeight(current);
		} else {
			current += tok;
			weight += w;
		}
	}

	if (lines.length < maxLines && current.trim()) {
		lines.push(current.trim());
	}

	const joinedLen = lines.join('').replace(/\s+/g, '').length;
	const origLen = text.replace(/\s+/g, '').length;
	if (lines.length === maxLines && origLen > joinedLen + 1) {
		lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, -1)}…`;
	}
	return lines;
}

export function renderHeaderGeometrySvg(seedStr: string): string {
	const h = hashString(seedStr);
	const rand = seededRandom(h);
	const cx = 74 + Math.round(rand() * 140);
	const cy = 28 + Math.round(rand() * 28);
	const r1 = 18 + Math.round(rand() * 18);
	const r2 = r1 + 14 + Math.round(rand() * 12);
	const bars: string[] = [];
	for (let i = 0; i < 14; i++) {
		const bh = 6 + Math.round(rand() * 28);
		const x = 14 + i * 16;
		const isAccent = i === (h % 14);
		bars.push(
			`<rect x="${x}" y="${58 - bh}" width="2" height="${bh}" fill="${isAccent ? 'var(--accent)' : 'var(--border-strong)'}" opacity="${isAccent ? '0.95' : '0.65'}" />`
		);
	}
	const codeTag = `ID:${(h % 0xffff).toString(16).toUpperCase().padStart(4, '0')}`;
	return `<svg viewBox="0 0 260 68" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
		<line x1="0" y1="58" x2="260" y2="58" stroke="var(--border)" stroke-width="1"/>
		${bars.join('')}
		<circle cx="${cx}" cy="${cy}" r="${r1}" stroke="var(--border-strong)" stroke-width="1" stroke-dasharray="2 3"/>
		<circle cx="${cx}" cy="${cy}" r="${r2}" stroke="var(--border)" stroke-width="1"/>
		<circle cx="${cx}" cy="${cy}" r="2.8" fill="var(--accent)"/>
		<text x="256" y="14" text-anchor="end" font-family="monospace" font-size="9" fill="var(--ink-faint)">${codeTag}</text>
	</svg>`;
}

export interface OgCardOptions {
	title: string;
	subtitle: string;
	eyebrow: string;
	meta: string;
	seed: string;
}

export function renderOgSvg({ title, subtitle, eyebrow, meta, seed }: OgCardOptions): string {
	const h = hashString(seed);
	const rand = seededRandom(h);
	const titleLines = wrapLines(title, 23, 3);
	const subLines = wrapLines(subtitle, 46, 2);

	const cx = 960 + Math.round((rand() - 0.5) * 90);
	const cy = 285 + Math.round((rand() - 0.5) * 90);
	const r1 = 76 + Math.round(rand() * 44);
	const r2 = r1 + 52;
	const r3 = r2 + 54;
	const specimen = `SPEC-${(h % 0xffff).toString(16).toUpperCase().padStart(4, '0')}`;

	const ticks: string[] = [];
	for (let i = 0; i < 24; i++) {
		const y = 96 + i * 18;
		const len = i % 4 === 0 ? 18 : 8;
		const color = i === (h % 24) ? '#E89B3C' : '#2E3440';
		ticks.push(`<line x1="1126" y1="${y}" x2="${1126 - len}" y2="${y}" stroke="${color}" stroke-width="2"/>`);
	}

	const titleSvg = titleLines
		.map(
			(line, idx) =>
				`<text x="84" y="${238 + idx * 66}" font-family="sans-serif" font-size="50" font-weight="700" fill="#E6E4DD">${escapeXml(line)}</text>`
		)
		.join('');

	const subBaseY = 238 + titleLines.length * 66 + 22;
	const subSvg = subLines
		.map(
			(line, idx) =>
				`<text x="84" y="${subBaseY + idx * 34}" font-family="sans-serif" font-size="24" fill="#989DA6">${escapeXml(line)}</text>`
		)
		.join('');

	return `<svg width="1200" height="630" viewBox="0 0 1200 630" fill="none" xmlns="http://www.w3.org/2000/svg">
	<defs>
		<pattern id="dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
			<circle cx="2" cy="2" r="1.2" fill="#2A2E36"/>
		</pattern>
	</defs>
	<rect width="1200" height="630" fill="#141619"/>
	<rect x="36" y="36" width="1128" height="558" rx="10" fill="#1A1D22" stroke="#2A2E36" stroke-width="2"/>
	<rect x="740" y="37" width="423" height="556" fill="url(#dots)" opacity="0.85"/>
	<line x1="740" y1="36" x2="740" y2="594" stroke="#2A2E36" stroke-width="1.5"/>

	<!-- Geometric telemetry artwork -->
	<circle cx="${cx}" cy="${cy}" r="${r3}" stroke="#262B33" stroke-width="1.5"/>
	<circle cx="${cx}" cy="${cy}" r="${r2}" stroke="#313742" stroke-width="1.5" stroke-dasharray="4 6"/>
	<circle cx="${cx}" cy="${cy}" r="${r1}" stroke="#E89B3C" stroke-width="2" opacity="0.72"/>
	<circle cx="${cx}" cy="${cy}" r="7" fill="#E89B3C"/>
	<line x1="${cx - r3}" y1="${cy}" x2="${cx + r3}" y2="${cy}" stroke="#2A2E36" stroke-width="1"/>
	<line x1="${cx}" y1="${cy - r3}" x2="${cx}" y2="${cy + r3}" stroke="#2A2E36" stroke-width="1"/>
	${ticks.join('')}

	<!-- Top bar -->
	<rect x="84" y="88" width="12" height="12" rx="2" fill="#E89B3C"/>
	<text x="108" y="100" font-family="monospace" font-size="22" font-weight="700" fill="#E6E4DD">cooljz</text>
	<text x="218" y="100" font-family="monospace" font-size="18" fill="#6B717C">/ ${escapeXml(eyebrow)}</text>
	<text x="1124" y="84" text-anchor="end" font-family="monospace" font-size="15" fill="#6B717C">${specimen}</text>

	<!-- Title and subtitle -->
	${titleSvg}
	${subSvg}

	<!-- Bottom bar -->
	<line x1="84" y1="518" x2="692" y2="518" stroke="#2A2E36" stroke-width="1.5"/>
	<circle cx="91" cy="552" r="5" fill="#38D4D1"/>
	<text x="108" y="558" font-family="monospace" font-size="18" fill="#989DA6">${escapeXml(meta)}</text>
	<text x="692" y="558" text-anchor="end" font-family="monospace" font-size="18" fill="#6B717C">cooljz.github.io</text>
</svg>`;
}
