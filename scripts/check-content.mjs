#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const WRITING_DIR = path.resolve('src/content/writing');
const PROJECTS_DIR = path.resolve('src/content/projects');
const NOW_PATH = path.resolve('src/data/now.json');

const VALID_KINDS = new Set(['essay', 'note', 'log', 'experiment']);
const VALID_EPISTEMIC = new Set(['verified', 'working', 'opinion', 'unverified']);
const VALID_STATUS = new Set(['active', 'shipped', 'wip', 'experiment', 'archived']);

const SECRET_PATTERNS = [
	{ name: 'Vault sensitive marker', regex: /^sensitive:\s*true\b/im },
	{ name: 'Private key header', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
	{ name: 'GitHub PAT', regex: /\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/ },
	{ name: 'OpenAI/Anthropic-style key', regex: /\bsk-[A-Za-z0-9_-]{24,}\b/ },
	{ name: 'Google API key', regex: /\bAIza[0-9A-Za-z_-]{30,}\b/ },
	{ name: 'OCI private key path', regex: /oci_api_key\.pem/i },
];

const errors = [];

function listContentFiles(dir) {
	if (!fs.existsSync(dir)) return [];
	return fs
		.readdirSync(dir)
		.filter((f) => /\.(md|mdx)$/i.test(f))
		.map((f) => path.join(dir, f));
}

function parseFrontmatterBlock(raw, filePath) {
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	if (!match) {
		errors.push(`${filePath}: missing YAML frontmatter block.`);
		return null;
	}
	const block = match[1];
	const fields = {};
	for (const line of block.split(/\r?\n/)) {
		const m = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
		if (m) {
			fields[m[1]] = m[2].trim();
		}
	}
	return fields;
}

function stripQuotes(val = '') {
	return val.replace(/^['"]|['"]$/g, '').trim();
}

function parseInlineArray(val = '') {
	const m = val.match(/^\[(.*)\]$/);
	if (!m) return [];
	return m[1]
		.split(',')
		.map((s) => stripQuotes(s))
		.filter(Boolean);
}

function checkSecrets(raw, relPath) {
	for (const { name, regex } of SECRET_PATTERNS) {
		if (regex.test(raw)) {
			errors.push(`${relPath}: blocked by privacy guardrail (${name}).`);
		}
	}
}

const projectFiles = listContentFiles(PROJECTS_DIR);
const projectSlugs = new Set();

for (const file of projectFiles) {
	const rel = path.relative(process.cwd(), file);
	const slug = path.basename(file).replace(/\.(md|mdx)$/i, '');
	projectSlugs.add(slug);

	const raw = fs.readFileSync(file, 'utf8');
	checkSecrets(raw, rel);
	const fm = parseFrontmatterBlock(raw, rel);
	if (!fm) continue;

	if (!stripQuotes(fm.title)) errors.push(`${rel}: missing 'title'.`);
	if (!stripQuotes(fm.summary)) errors.push(`${rel}: missing 'summary'.`);
	if (!stripQuotes(fm.pubDate) || Number.isNaN(Date.parse(stripQuotes(fm.pubDate)))) {
		errors.push(`${rel}: invalid or missing 'pubDate'.`);
	}
	const status = stripQuotes(fm.status || 'wip');
	if (!VALID_STATUS.has(status)) {
		errors.push(`${rel}: invalid status '${status}'.`);
	}
}

const writingFiles = listContentFiles(WRITING_DIR);
for (const file of writingFiles) {
	const rel = path.relative(process.cwd(), file);
	const raw = fs.readFileSync(file, 'utf8');
	checkSecrets(raw, rel);
	const fm = parseFrontmatterBlock(raw, rel);
	if (!fm) continue;

	if (!stripQuotes(fm.title)) errors.push(`${rel}: missing 'title'.`);
	if (!stripQuotes(fm.description)) errors.push(`${rel}: missing 'description'.`);
	if (!stripQuotes(fm.pubDate) || Number.isNaN(Date.parse(stripQuotes(fm.pubDate)))) {
		errors.push(`${rel}: invalid or missing 'pubDate'.`);
	}
	const kind = stripQuotes(fm.kind || 'note');
	if (!VALID_KINDS.has(kind)) {
		errors.push(`${rel}: invalid kind '${kind}'.`);
	}
	const epistemic = stripQuotes(fm.epistemic || 'working');
	if (!VALID_EPISTEMIC.has(epistemic)) {
		errors.push(`${rel}: invalid epistemic '${epistemic}'.`);
	}

	const related = parseInlineArray(fm.relatedProjects);
	for (const pSlug of related) {
		if (!projectSlugs.has(pSlug)) {
			errors.push(`${rel}: relatedProjects references unknown project '${pSlug}'.`);
		}
	}
}

// Validate now.json
if (fs.existsSync(NOW_PATH)) {
	try {
		const rawNow = fs.readFileSync(NOW_PATH, 'utf8');
		checkSecrets(rawNow, 'src/data/now.json');
		const parsed = JSON.parse(rawNow);
		if (!parsed.updated || !Array.isArray(parsed.items)) {
			errors.push('src/data/now.json: must contain "updated" string and "items" array.');
		}
	} catch (e) {
		errors.push(`src/data/now.json: invalid JSON (${e.message}).`);
	}
}

if (errors.length > 0) {
	console.error('Content validation failed:\n');
	for (const err of errors) {
		console.error(`  - ${err}`);
	}
	process.exit(1);
}

console.log(
	`Content check passed: ${writingFiles.length} writing entries, ${projectFiles.length} projects, 0 privacy violations.`
);
