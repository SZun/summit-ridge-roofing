import { enhancedImages } from '@sveltejs/enhanced-img';
import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { functionsMixins } from 'vite-plugin-functions-mixins';
import path from 'node:path';

const stylesDirectory = path.resolve(import.meta.dirname, 'src/styles');

/** Set by the GitHub Pages workflow to `/<repo-name>`; empty everywhere else. */
const basePath = (process.env.BASE_PATH ?? '') as '' | `/${string}`;

/** Makes SCSS tokens and mixins available in every component without an explicit @use. */
function injectSharedScss(source: string, filename: string): string {
	const isSharedStylesheet = filename.startsWith(stylesDirectory);
	return isSharedStylesheet ? source : `@use 'index' as *;\n${source}`;
}

export default defineConfig({
	plugins: [
		enhancedImages(),
		sveltekit({
			preprocess: vitePreprocess(),
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter(),
			paths: { base: basePath }
		}),
		functionsMixins({ deps: ['m3-svelte'] })
	],
	// Keeps the minifier from rewriting light-dark(), which m3-svelte's colors depend on.
	build: { cssTarget: 'esnext' },
	css: {
		preprocessorOptions: {
			scss: {
				loadPaths: [stylesDirectory],
				additionalData: injectSharedScss
			}
		}
	},
	test: {
		expect: { requireAssertions: true },
		coverage: {
			provider: 'v8',
			include: ['src/lib/**/*.{ts,svelte}'],
			exclude: ['src/lib/**/*.test.ts', 'src/lib/index.ts'],
			thresholds: { lines: 90, branches: 90, functions: 90, statements: 90 }
		},
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.test.ts'],
					exclude: ['src/**/*.svelte.test.ts']
				}
			},
			{
				extends: './vite.config.ts',
				resolve: { conditions: ['browser'] },
				test: {
					name: 'client',
					environment: 'jsdom',
					include: ['src/**/*.svelte.test.ts'],
					setupFiles: ['./vitest-setup.ts']
				}
			}
		]
	}
});
