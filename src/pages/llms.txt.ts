import type { APIRoute } from 'astro';
import { REPO_URL, SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '../consts';
import { getPublishedProjects, getPublishedWriting } from '../lib/content';

export const GET: APIRoute = async () => {
	const [posts, projects] = await Promise.all([getPublishedWriting(), getPublishedProjects()]);

	const lines = [
		`# ${SITE_TITLE}`,
		'',
		`> ${SITE_DESCRIPTION}`,
		'',
		`- Site: ${SITE_URL}`,
		`- Repository: ${REPO_URL}`,
		`- Full corpus: ${SITE_URL}/llms-full.txt`,
		`- AI Publishing Spec: ${SITE_URL}/agent-spec.md`,
		'',
		'## Projects',
		...projects.map(
			(p) =>
				`- [${p.data.title}](${SITE_URL}/projects/${p.id}.md) (status: ${p.data.status}): ${p.data.summary}${p.data.demoUrl ? ` | Live: ${p.data.demoUrl}` : ''}`
		),
		'',
		'## Writing',
		...posts.map(
			(p) =>
				`- [${p.data.title}](${SITE_URL}/writing/${p.id}.md) (${p.data.pubDate.toISOString().slice(0, 10)}, ${p.data.kind}/${p.data.epistemic}): ${p.data.description}`
		),
		'',
	];

	return new Response(lines.join('\n'), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
};
