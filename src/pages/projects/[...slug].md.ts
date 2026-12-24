import type { APIRoute } from 'astro';
import { buildRawProjectMarkdown, getPublishedProjects } from '../../lib/content';

export async function getStaticPaths() {
	const projects = await getPublishedProjects();
	return projects.map((project) => ({
		params: { slug: project.id },
		props: { project },
	}));
}

export const GET: APIRoute = ({ props }) => {
	const md = buildRawProjectMarkdown(props.project);
	return new Response(md, {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
		},
	});
};
