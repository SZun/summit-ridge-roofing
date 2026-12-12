import { resolve } from '$app/paths';
// `no-inline` keeps Vite from turning small icons into data: URLs, which manifests cannot use.
import icon192 from '#lib/assets/icon-192.png?no-inline';
import icon512 from '#lib/assets/icon-512.png?no-inline';
import { site } from '#lib/site.ts';
import { surfaceColors } from '#lib/theme-colors.ts';

export const prerender = true;

/** The web app manifest: lets phones open the site from the home screen without browser chrome. */
export function GET(): Response {
	const manifest = {
		name: site.name,
		short_name: site.shortName,
		start_url: resolve('/'),
		display: 'standalone',
		background_color: surfaceColors.light,
		theme_color: surfaceColors.light,
		icons: [
			{ src: icon192, sizes: '192x192', type: 'image/png' },
			{ src: icon512, sizes: '512x512', type: 'image/png' }
		]
	};

	return new Response(JSON.stringify(manifest), {
		headers: { 'Content-Type': 'application/manifest+json' }
	});
}
