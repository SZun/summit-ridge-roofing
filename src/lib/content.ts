// Example page copy for the fictional Summit Ridge Roofing. Forks rewrite this file.
import type { IconifyIcon } from '@iconify/types';
import iconCheckCircle from '@ktibow/iconset-material-symbols/check-circle-outline-rounded';
import iconConstruction from '@ktibow/iconset-material-symbols/construction-rounded';
import iconHandyman from '@ktibow/iconset-material-symbols/handyman-outline';
import iconRoofing from '@ktibow/iconset-material-symbols/roofing-rounded';
import iconSearchCheck from '@ktibow/iconset-material-symbols/search-check-rounded';
import iconThunderstorm from '@ktibow/iconset-material-symbols/thunderstorm-outline-rounded';

export interface NavLink {
	sectionId: string;
	label: string;
}

export interface Service {
	title: string;
	description: string;
	icon: IconifyIcon;
}

export interface Commitment {
	title: string;
	description: string;
}

export const sectionIds = {
	services: 'services',
	about: 'about',
	projects: 'projects',
	estimate: 'estimate'
} as const;

export const navLinks: NavLink[] = [
	{ sectionId: sectionIds.services, label: 'Services' },
	{ sectionId: sectionIds.about, label: 'About' },
	{ sectionId: sectionIds.projects, label: 'Projects' }
];

export const hero = {
	title: 'Roofs built for Front Range hail',
	lead: 'Inspections, repairs and full replacements for homes from Fort Collins to Castle Rock. We document storm damage for your insurance claim.',
	highlights: ['Free inspections', 'Insurance claim help', 'Financing available']
};

export const services: Service[] = [
	{
		title: 'Roof replacement',
		description:
			'Tear-off to final walk-through in as little as two days, with impact-rated shingles or standing-seam metal.',
		icon: iconRoofing
	},
	{
		title: 'Repairs',
		description:
			'Missing shingles, leaks around chimneys and vents, damaged flashing. Fixed fast, before water gets in.',
		icon: iconHandyman
	},
	{
		title: 'Storm and hail damage',
		description:
			'We photograph every bruise and crack, meet your adjuster on the roof and handle the paperwork with you.',
		icon: iconThunderstorm
	},
	{
		title: 'Inspections',
		description:
			'A free, honest look at your roof after a storm or before you buy a home, with a written report.',
		icon: iconSearchCheck
	}
];

export const stormCallout = {
	title: 'Hail in your neighborhood?',
	description:
		'Insurance claims have deadlines. Book a free inspection now and we will meet your adjuster on site.'
};

export const about = {
	title: 'A local crew since 2009',
	paragraphs: [
		'Summit Ridge started with one truck and a two-person crew in Golden. Today we roof more than 300 Front Range homes a year, and the same crew that quotes your job is the crew that installs it.',
		'We live here too. We know what a spring hailstorm does to a 20-year-old roof, and we build every roof to stand up to the next one.'
	],
	commitmentsTitle: 'What you can count on',
	commitments: [
		{
			title: 'Written, itemized estimates',
			description: 'Every material and line item on paper. No pressure, no surprise charges.'
		},
		{
			title: 'Help with insurance claims',
			description: 'Photos, measurements and an adjuster meeting, at no cost to you.'
		},
		{
			title: '10-year workmanship warranty',
			description: 'On top of the manufacturer warranty, transferable if you sell.'
		},
		{
			title: 'Licensed and insured in Colorado',
			description: 'Fully insured crews and permits pulled for every job.'
		}
	] satisfies Commitment[],
	icon: iconCheckCircle
};

export const projectsSection = {
	title: 'Recent projects',
	lead: 'A few of the roofs we have finished across the Front Range this year.'
};

export const estimateSection = {
	title: 'Request a free estimate',
	lead: 'Tell us about your roof and we will call you within one business day to set up a free inspection.',
	callTitle: 'Prefer to talk?',
	icon: iconConstruction
};
