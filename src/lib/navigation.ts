import type { IconifyIcon } from '@iconify/types';
import iconServices from '@ktibow/iconset-material-symbols/construction-rounded';
import iconHome from '@ktibow/iconset-material-symbols/home-outline-rounded';
import iconAbout from '@ktibow/iconset-material-symbols/info-outline-rounded';
import iconWork from '@ktibow/iconset-material-symbols/photo-library-outline-rounded';
import { resolve } from '$app/paths';
import { sectionIds } from './content.ts';

export interface SitePage {
	path: '/' | '/services' | '/projects' | '/about';
	label: string;
	icon: IconifyIcon;
}

/** The site's pages, in menu order: the phone's bottom tabs and the desktop's top links. */
export const sitePages: SitePage[] = [
	{ path: '/', label: 'Home', icon: iconHome },
	{ path: '/services', label: 'Services', icon: iconServices },
	{ path: '/projects', label: 'Our work', icon: iconWork },
	{ path: '/about', label: 'About', icon: iconAbout }
];

const ESTIMATE_HASH = `#${sectionIds.estimate}`;

/** Matches every link to the estimate form, whichever page it is on. */
export const ESTIMATE_LINK_SELECTOR = `a[href$="${ESTIMATE_HASH}"]`;

/**
 * Where "free estimate" links point: the estimate section of the home page. Once the page is interactive
 * the layout opens the estimate sheet for these links instead, on whichever page the visitor is.
 */
export function estimateHref(): string {
	return `${resolve('/')}${ESTIMATE_HASH}`;
}
