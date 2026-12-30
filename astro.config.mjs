// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

/** Serve `public/<dir>/index.html` on `/<dir>/` in `astro dev` and `astro preview`. */
function publicSubdirIndex() {
	const publicDir = path.resolve('public');
	/** @param {import('vite').Connect.Server} middlewares */
	const attach = (middlewares) => {
		middlewares.use((req, res, next) => {
			if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) return next();
			const url = new URL(req.url, 'http://localhost');
			const rel = url.pathname.replace(/^\/+|\/+$/g, '');
			if (!rel || rel.includes('..')) return next();
			const indexFile = path.join(publicDir, rel, 'index.html');
			if (!fs.existsSync(indexFile)) return next();

			if (!url.pathname.endsWith('/')) {
				res.statusCode = 302;
				res.setHeader('Location', `${url.pathname}/${url.search}`);
				res.end();
				return;
			}

			res.statusCode = 200;
			res.setHeader('Content-Type', 'text/html; charset=utf-8');
			if (req.method === 'HEAD') {
				res.end();
				return;
			}
			fs.createReadStream(indexFile).pipe(res);
		});
	};

	return {
		name: 'public-subdir-index',
		/** @param {import('vite').ViteDevServer} server */
		configureServer(server) {
			attach(server.middlewares);
		},
		/** @param {import('vite').PreviewServer} server */
		configurePreviewServer(server) {
			attach(server.middlewares);
		},
	};
}

export default defineConfig({
	site: 'https://cooljz.github.io',
	integrations: [mdx(), sitemap()],
	vite: {
		plugins: [publicSubdirIndex()],
	},
	markdown: {
		shikiConfig: {
			themes: {
				light: 'github-light',
				dark: 'github-dark-dimmed',
			},
			defaultColor: false,
		},
	},
	fonts: [
		{
			provider: fontProviders.local(),
			name: 'Atkinson',
			cssVariable: '--font-atkinson',
			fallbacks: ['system-ui', '-apple-system', 'sans-serif'],
			options: {
				variants: [
					{
						src: ['./src/assets/fonts/atkinson-regular.woff'],
						weight: 400,
						style: 'normal',
						display: 'swap',
					},
					{
						src: ['./src/assets/fonts/atkinson-bold.woff'],
						weight: 700,
						style: 'normal',
						display: 'swap',
					},
				],
			},
		},
	],
});
