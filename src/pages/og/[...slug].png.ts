import type { APIRoute } from 'astro';
import sharp from 'sharp';
import {
	EPISTEMIC_LABELS,
	KIND_LABELS,
	PROJECT_STATUS_LABELS,
	SITE_SUBTITLE,
	SITE_TITLE,
} from '../../consts';
import { getPublishedProjects, getPublishedWriting } from '../../lib/content';
import { renderOgSvg, type OgCardOptions } from '../../lib/cover';

export async function getStaticPaths() {
	const [posts, projects] = await Promise.all([getPublishedWriting(), getPublishedProjects()]);

	const paths: Array<{ params: { slug: string }; props: OgCardOptions }> = [
		{
			params: { slug: 'home' },
			props: {
				title: SITE_TITLE,
				subtitle: SITE_SUBTITLE,
				eyebrow: 'WORKBENCH',
				meta: `${projects.length} PROJECTS · ${posts.length} NOTES`,
				seed: 'cooljz-home',
			},
		},
	];

	for (const post of posts) {
		const kind = KIND_LABELS[post.data.kind] ?? post.data.kind;
		const ep = EPISTEMIC_LABELS[post.data.epistemic]?.label ?? post.data.epistemic;
		paths.push({
			params: { slug: `writing/${post.id}` },
			props: {
				title: post.data.title,
				subtitle: post.data.description,
				eyebrow: `WRITING · ${kind}`,
				meta: `${post.data.pubDate.toISOString().slice(0, 10)} · ${ep}`,
				seed: post.data.coverSeed ?? post.id,
			},
		});
	}

	for (const project of projects) {
		const st = PROJECT_STATUS_LABELS[project.data.status]?.label ?? project.data.status;
		paths.push({
			params: { slug: `projects/${project.id}` },
			props: {
				title: project.data.title,
				subtitle: project.data.summary,
				eyebrow: `PROJECT · ${st}`,
				meta: project.data.stack.slice(0, 3).join(' · ') || 'PROJECT',
				seed: project.id,
			},
		});
	}

	return paths;
}

export const GET: APIRoute = async ({ props }) => {
	const svg = renderOgSvg(props as OgCardOptions);
	const png = await sharp(Buffer.from(svg)).png().toBuffer();
	return new Response(new Uint8Array(png), {
		headers: { 'Content-Type': 'image/png' },
	});
};
