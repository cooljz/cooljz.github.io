#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const [, , collection, ...rawArgs] = process.argv;

if (!['writing', 'projects'].includes(collection)) {
	console.error('Usage: node scripts/new-content.mjs <writing|projects> --slug <slug> --title "<title>" [...]');
	process.exit(1);
}

const args = {};
for (let i = 0; i < rawArgs.length; i++) {
	const token = rawArgs[i];
	if (token.startsWith('--')) {
		const key = token.slice(2);
		const next = rawArgs[i + 1];
		if (!next || next.startsWith('--')) {
			args[key] = true;
		} else {
			args[key] = next;
			i++;
		}
	}
}

const today = new Date().toISOString().slice(0, 10);
const slug = String(args.slug || '')
	.trim()
	.toLowerCase()
	.replace(/[^a-z0-9-]+/g, '-')
	.replace(/^-+|-+$/g, '');

if (!slug) {
	console.error('Error: --slug is required (lowercase letters, digits, hyphens).');
	process.exit(1);
}

const title = String(args.title || slug);
const targetDir = path.resolve('src/content', collection);
const targetFile = path.join(targetDir, `${slug}.mdx`);

if (fs.existsSync(targetFile) && !args.force) {
	console.error(`Error: ${targetFile} already exists. Pass --force to overwrite.`);
	process.exit(1);
}

const tags = args.tags
	? String(args.tags)
			.split(',')
			.map((t) => t.trim())
			.filter(Boolean)
	: [];

let content = '';

if (collection === 'writing') {
	const kind = args.kind || 'note';
	const epistemic = args.epistemic || 'working';
	const desc = String(args.description || '一句话概括本文解决的问题或记录的结论。');
	const related = args.projects
		? String(args.projects)
				.split(',')
				.map((s) => s.trim())
				.filter(Boolean)
		: [];

	content = `---
title: ${JSON.stringify(title)}
description: ${JSON.stringify(desc)}
pubDate: ${today}
kind: ${JSON.stringify(kind)}
epistemic: ${JSON.stringify(epistemic)}
tags: ${JSON.stringify(tags)}
relatedProjects: ${JSON.stringify(related)}
draft: ${args.draft ? 'true' : 'false'}
---

import Callout from '../../components/mdx/Callout.astro';
import Sidenote from '../../components/mdx/Sidenote.astro';

在这里开始正文。
`;
} else {
	const summary = String(args.summary || '一句话说明这个项目解决什么问题。');
	const status = args.status || 'wip';
	const stack = args.stack
		? String(args.stack)
				.split(',')
				.map((s) => s.trim())
				.filter(Boolean)
		: [];
	const repoLine = args.repo ? `repoUrl: ${JSON.stringify(args.repo)}\n` : '';
	const demoLine = args.demo ? `demoUrl: ${JSON.stringify(args.demo)}\n` : '';

	content = `---
title: ${JSON.stringify(title)}
summary: ${JSON.stringify(summary)}
status: ${JSON.stringify(status)}
featured: ${args.featured ? 'true' : 'false'}
order: 100
pubDate: ${today}
${repoLine}${demoLine}embedDemo: ${args.demo ? 'true' : 'false'}
stack: ${JSON.stringify(stack)}
tags: ${JSON.stringify(tags)}
highlights:
  - "核心特点一"
draft: ${args.draft ? 'true' : 'false'}
---

import DecisionLog from '../../components/mdx/DecisionLog.astro';

## 解决什么问题

在这里写清背景、机制与使用边界。
`;
}

fs.mkdirSync(targetDir, { recursive: true });
fs.writeFileSync(targetFile, content, 'utf8');
console.log(`Created ${path.relative(process.cwd(), targetFile)}`);
