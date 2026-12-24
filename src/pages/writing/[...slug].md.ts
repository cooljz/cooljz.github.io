import type { APIRoute } from 'astro';
import { buildRawWritingMarkdown, getPublishedWriting } from '../../lib/content';

export async function getStaticPaths() {
	const posts = await getPublishedWriting();
	return posts.map((post) => ({
		params: { slug: post.id },
		props: { post },
	}));
}

export const GET: APIRoute = ({ props }) => {
	const md = buildRawWritingMarkdown(props.post);
	return new Response(md, {
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
		},
	});
};
