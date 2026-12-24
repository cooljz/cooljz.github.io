#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const rawArgs = process.argv.slice(2);
let repoInput = '';
const flags = {};

for (let i = 0; i < rawArgs.length; i++) {
	const token = rawArgs[i];
	if (token.startsWith('--')) {
		const key = token.slice(2);
		const next = rawArgs[i + 1];
		if (!next || next.startsWith('--')) {
			flags[key] = true;
		} else {
			flags[key] = next;
			i++;
		}
	} else if (!repoInput) {
		repoInput = token;
	}
}

if (!repoInput) {
	console.error(
		'Usage: npm run import:repo -- <owner/repo | https://github.com/owner/repo> [--slug name] [--status shipped] [--featured] [--force]'
	);
	process.exit(1);
}

const normalized = repoInput
	.trim()
	.replace(/^https?:\/\/github\.com\//i, '')
	.replace(/\.git$/i, '')
	.replace(/\/+$/, '');

const parts = normalized.split('/');
if (parts.length !== 2 || !parts[0] || !parts[1]) {
	console.error(`Invalid GitHub repository identifier: ${repoInput}`);
	process.exit(1);
}

const [owner, repo] = parts;
const headers = {
	Accept: 'application/vnd.github+json',
	'User-Agent': 'cooljz-site-importer',
};
if (process.env.GITHUB_TOKEN) {
	headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
}

async function fetchJson(url) {
	const res = await fetch(url, { headers });
	if (!res.ok) {
		throw new Error(`GitHub API ${res.status} for ${url}`);
	}
	return res.json();
}

const repoData = await fetchJson(`https://api.github.com/repos/${owner}/${repo}`);

let languages = [];
try {
	const langObj = await fetchJson(`https://api.github.com/repos/${owner}/${repo}/languages`);
	languages = Object.keys(langObj).slice(0, 5);
} catch {
	if (repoData.language) languages = [repoData.language];
}

let readmeExcerpt = '';
try {
	const readmeData = await fetchJson(`https://api.github.com/repos/${owner}/${repo}/readme`);
	if (readmeData.content) {
		const raw = Buffer.from(readmeData.content, 'base64').toString('utf8');
		const cleaned = raw
			.replace(/^#\s+.*$/m, '')
			.replace(/!\[[^\]]*\]\([^)]+\)/g, '')
			.trim();
		readmeExcerpt = cleaned
			.split(/\n{2,}/)
			.filter((block) => block.trim() && !block.trim().startsWith('```'))
			.slice(0, 3)
			.join('\n\n')
			.slice(0, 900);
	}
} catch {
	// README is optional
}

const slug = String(flags.slug || repo)
	.toLowerCase()
	.replace(/[^a-z0-9-]+/g, '-')
	.replace(/^-+|-+$/g, '');

const homepage = (repoData.homepage || '').trim();
const pagesUrl = repoData.has_pages ? `https://${owner.toLowerCase()}.github.io/${repo}/` : '';
const demoUrl = homepage && /^https?:\/\//i.test(homepage) ? homepage : pagesUrl;
const embedDemo = flags['embed-demo'] !== undefined ? flags['embed-demo'] !== 'false' : Boolean(demoUrl);
const status = flags.status || (repoData.archived ? 'archived' : demoUrl ? 'shipped' : 'wip');
const featured = Boolean(flags.featured);
const today = new Date().toISOString().slice(0, 10);
const pubDate = (repoData.created_at || today).slice(0, 10);
const updatedDate = (repoData.pushed_at || today).slice(0, 10);
const summary =
	(repoData.description || '').trim() || `独立维护在 GitHub（${owner}/${repo}）的工具项目。`;
const tags = Array.isArray(repoData.topics) && repoData.topics.length > 0 ? repoData.topics.slice(0, 6) : ['project'];

const highlights = [
	languages.length ? `主要技术栈：${languages.join(' / ')}` : '独立 GitHub 仓库维护',
	demoUrl ? `在线地址：${demoUrl}` : '开源实现，详见仓库说明',
];

const targetPath = path.resolve('src/content/projects', `${slug}.mdx`);
if (fs.existsSync(targetPath) && !flags.force) {
	console.error(`Error: ${targetPath} already exists. Pass --force to overwrite.`);
	process.exit(1);
}

const demoLine = demoUrl ? `demoUrl: ${JSON.stringify(demoUrl)}\n` : '';
const mdx = `---
title: ${JSON.stringify(repoData.name)}
summary: ${JSON.stringify(summary)}
status: ${JSON.stringify(status)}
featured: ${featured}
order: 100
pubDate: ${pubDate}
updatedDate: ${updatedDate}
repoUrl: ${JSON.stringify(repoData.html_url)}
${demoLine}embedDemo: ${embedDemo}
demoHeight: 680
stack: ${JSON.stringify(languages)}
tags: ${JSON.stringify(tags)}
highlights:
${highlights.map((h) => `  - ${JSON.stringify(h)}`).join('\n')}
draft: false
---

## 项目简介

${readmeExcerpt || summary}

## 仓库与源码

完整代码、文档与变更记录见 [${owner}/${repo}](${repoData.html_url})。
`;

fs.mkdirSync(path.dirname(targetPath), { recursive: true });
fs.writeFileSync(targetPath, mdx, 'utf8');
console.log(`Imported ${owner}/${repo} -> ${path.relative(process.cwd(), targetPath)}`);
