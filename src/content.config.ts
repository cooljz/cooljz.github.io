import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const writing = defineCollection({
	loader: glob({ base: './src/content/writing', pattern: '**/*.{md,mdx}' }),
	schema: ({ image }) =>
		z.object({
			title: z.string().min(1),
			description: z.string().min(1),
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			kind: z.enum(['essay', 'note', 'log', 'experiment']).default('note'),
			epistemic: z.enum(['verified', 'working', 'opinion', 'unverified']).default('working'),
			tags: z.array(z.string()).default([]),
			relatedProjects: z.array(z.string()).default([]),
			tocLabels: z.array(z.string()).default([]),
			draft: z.boolean().default(false),
			coverSeed: z.string().optional(),
			heroImage: z.optional(image()),
		}),
});

const projects = defineCollection({
	loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
	schema: () =>
		z.object({
			title: z.string().min(1),
			summary: z.string().min(1),
			status: z.enum(['active', 'shipped', 'wip', 'experiment', 'archived']).default('wip'),
			featured: z.boolean().default(false),
			order: z.number().default(100),
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			repoUrl: z.string().url().optional(),
			demoUrl: z.string().url().optional(),
			presentation: z.enum(['article', 'app']).default('article'),
			embedDemo: z.boolean().default(false),
			demoHeight: z.number().default(680),
			stack: z.array(z.string()).default([]),
			tags: z.array(z.string()).default([]),
			highlights: z.array(z.string()).default([]),
			draft: z.boolean().default(false),
		}),
});

export const collections = { writing, projects };
