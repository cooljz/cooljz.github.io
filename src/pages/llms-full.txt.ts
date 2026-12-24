import type { APIRoute } from 'astro';
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '../consts';
import {
	buildRawProjectMarkdown,
	buildRawWritingMarkdown,
	getPublishedProjects,
	getPublishedWriting,
} from '../lib/content';

export const GET: APIRoute = async () => {
	const [posts, projects] = await Promise.all([getPublishedWriting(), getPublishedProjects()]);

	const sections: string[] = [
		`# ${SITE_TITLE} — Full Content Corpus`,
		`> ${SITE_DESCRIPTION}`,
		`> Source: ${SITE_URL}`,
		'',
		'================================================================',
		'PROJECTS',
		'================================================================',
		'',
	];

	for (const project of projects) {
		sections.push(`<!-- ${SITE_URL}/projects/${project.id}/ -->`);
		sections.push(buildRawProjectMarkdown(project));
		sections.push('');
	}

	sections.push('================================================================');
	sections.push('WRITING');
	sections.push('================================================================');
	sections.push('');

	for (const post of posts) {
		sections.push(`<!-- ${SITE_URL}/writing/${post.id}/ -->`);
		sections.push(buildRawWritingMarkdown(post));
		sections.push('');
	}

	return new Response(sections.join('\n'), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
};
