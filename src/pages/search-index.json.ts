import type { APIRoute } from 'astro';
import { KIND_LABELS, PROJECT_STATUS_LABELS } from '../consts';
import {
	getPublishedProjects,
	getPublishedWriting,
	resolveDemoTarget,
	stripMdxForSearch,
} from '../lib/content';

export const GET: APIRoute = async () => {
	const [posts, projects] = await Promise.all([getPublishedWriting(), getPublishedProjects()]);

	const docs = [
		...projects.map((p) => {
			const demoTarget = resolveDemoTarget(p.data.demoUrl);
			const directUrl = p.data.presentation === 'app' && demoTarget ? demoTarget.href : `/projects/${p.id}/`;
			return {
				type: 'project' as const,
				title: p.data.title,
				summary: p.data.summary,
				url: directUrl,
				meta: PROJECT_STATUS_LABELS[p.data.status]?.label ?? p.data.status,
				tags: [...p.data.tags, ...p.data.stack],
				body: stripMdxForSearch(p.body),
			};
		}),
		...posts.map((p) => ({
			type: 'writing' as const,
			title: p.data.title,
			summary: p.data.description,
			url: `/writing/${p.id}/`,
			meta: `${KIND_LABELS[p.data.kind] ?? p.data.kind} · ${p.data.pubDate.toISOString().slice(0, 10)}`,
			tags: p.data.tags,
			body: stripMdxForSearch(p.body),
		})),
	];

	return new Response(JSON.stringify(docs), {
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
	});
};
