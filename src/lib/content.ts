import fs from 'node:fs';
import path from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import { SITE_URL } from '../consts';

export type WritingEntry = CollectionEntry<'writing'>;
export type ProjectEntry = CollectionEntry<'projects'>;

export async function getPublishedWriting(): Promise<WritingEntry[]> {
	const entries = await getCollection('writing', ({ data }) => !data.draft);
	return entries.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export async function getPublishedProjects(): Promise<ProjectEntry[]> {
	const entries = await getCollection('projects', ({ data }) => !data.draft);
	return entries.sort((a, b) => {
		if (a.data.featured !== b.data.featured) return a.data.featured ? -1 : 1;
		if (a.data.order !== b.data.order) return a.data.order - b.data.order;
		return b.data.pubDate.valueOf() - a.data.pubDate.valueOf();
	});
}

export function estimateReadingMinutes(rawBody: string | undefined): number {
	if (!rawBody) return 1;
	const clean = rawBody
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/<[^>]+>/g, ' ')
		.replace(/[#*_`>\-\[\]()]/g, ' ');
	const cjkCount = (clean.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length;
	const latinWords = (clean.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;
	const minutes = cjkCount / 360 + latinWords / 200;
	return Math.max(1, Math.round(minutes));
}

export function stripMdxForSearch(rawBody: string | undefined): string {
	if (!rawBody) return '';
	return rawBody
		.replace(/^import\s+.*$/gm, '')
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
		.replace(/[#*_`>~]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim()
		.slice(0, 1200);
}

export function formatFrontmatterYaml(record: Record<string, unknown>): string {
	const lines = ['---'];
	for (const [key, val] of Object.entries(record)) {
		if (val === undefined || val === null) continue;
		if (val instanceof Date) {
			lines.push(`${key}: ${val.toISOString().slice(0, 10)}`);
		} else if (Array.isArray(val)) {
			if (val.length === 0) continue;
			lines.push(`${key}: [${val.map((item) => JSON.stringify(String(item))).join(', ')}]`);
		} else if (typeof val === 'string') {
			lines.push(`${key}: ${JSON.stringify(val)}`);
		} else if (typeof val === 'boolean' || typeof val === 'number') {
			lines.push(`${key}: ${val}`);
		}
	}
	lines.push('---');
	return lines.join('\n');
}

export function buildRawWritingMarkdown(entry: WritingEntry): string {
	const fm = formatFrontmatterYaml({
		title: entry.data.title,
		description: entry.data.description,
		pubDate: entry.data.pubDate,
		updatedDate: entry.data.updatedDate,
		kind: entry.data.kind,
		epistemic: entry.data.epistemic,
		tags: entry.data.tags,
		relatedProjects: entry.data.relatedProjects,
	});
	return `${fm}\n\n${(entry.body ?? '').trim()}\n`;
}

export function resolveDemoTarget(demoUrl: string | undefined): { href: string; bundled: boolean } | null {
	if (!demoUrl) return null;
	if (demoUrl.startsWith(`${SITE_URL}/`)) {
		try {
			const pathname = new URL(demoUrl).pathname;
			const rel = pathname.replace(/^\/+|\/+$/g, '');
			if (rel && fs.existsSync(path.resolve('public', rel, 'index.html'))) {
				return { href: pathname, bundled: true };
			}
		} catch {
			// fall back to original URL
		}
	}
	return { href: demoUrl, bundled: false };
}

export function buildRawProjectMarkdown(entry: ProjectEntry): string {
	const fm = formatFrontmatterYaml({
		title: entry.data.title,
		summary: entry.data.summary,
		status: entry.data.status,
		pubDate: entry.data.pubDate,
		updatedDate: entry.data.updatedDate,
		repoUrl: entry.data.repoUrl,
		demoUrl: entry.data.demoUrl,
		stack: entry.data.stack,
		tags: entry.data.tags,
		highlights: entry.data.highlights,
	});
	return `${fm}\n\n${(entry.body ?? '').trim()}\n`;
}
