// Example page copy for the fictional Summit Ridge Roofing. Forks rewrite this file.
import type { IconifyIcon } from '@iconify/types';
import type { ServiceValue } from './estimate/fields.ts';
import iconCheckCircle from '@ktibow/iconset-material-symbols/check-circle-outline-rounded';
import iconConstruction from '@ktibow/iconset-material-symbols/construction-rounded';
import iconPayments from '@ktibow/iconset-material-symbols/payments-outline-rounded';
import iconHandyman from '@ktibow/iconset-material-symbols/handyman-outline';
import iconRoofing from '@ktibow/iconset-material-symbols/roofing-rounded';
import iconSearchCheck from '@ktibow/iconset-material-symbols/search-check-rounded';
import iconStar from '@ktibow/iconset-material-symbols/star-rounded';
import iconThunderstorm from '@ktibow/iconset-material-symbols/thunderstorm-outline-rounded';
import iconShield from '@ktibow/iconset-material-symbols/verified-user-outline-rounded';
import iconCertified from '@ktibow/iconset-material-symbols/workspace-premium-outline-rounded';

export interface Service {
	/** The option to preselect when a visitor asks for an estimate from this service. */
	estimateService: ServiceValue;
	title: string;
	description: string;
	icon: IconifyIcon;
}

export interface Review {
	name: string;
	town: string;
	/** Year and month, as `<time datetime>` expects: 2026-09. */
	month: string;
	rating: 1 | 2 | 3 | 4 | 5;
	job: string;
	text: string;
}

export interface Step {
	title: string;
	description: string;
}

export interface Question {
	question: string;
	answer: string;
}

export interface TrustSignal {
	title: string;
	detail: string;
	icon: IconifyIcon;
}

export interface Commitment {
	title: string;
	description: string;
}

export const sectionIds = {
	services: 'services',
	about: 'about',
	reviews: 'reviews',
	projects: 'projects',
	process: 'how-it-works',
	area: 'service-area',
	faq: 'questions',
	estimate: 'estimate'
} as const;

export const hero = {
	title: 'Roofs built for Front Range hail',
	lead: 'Inspections, repairs and full replacements for homes from Fort Collins to Castle Rock. We document storm damage for your insurance claim.',
	highlights: ['Free inspections', 'Insurance claim help', 'Financing available']
};

// Example figures for a fictional company. A fork replaces them with its real rating (and a link to its
// Google profile), the manufacturer programs it actually belongs to, and its lender's real terms.
export const trustSection = {
	label: 'Why homeowners choose us',
	signals: [
		{ title: '4.8 out of 5', detail: '212 homeowner reviews (example figure)', icon: iconStar },
		{
			title: 'Licensed, bonded and insured',
			detail: 'In every city we work in',
			icon: iconShield
		},
		{
			title: 'Manufacturer-certified crew',
			detail: 'Trained and certified by the shingle makers we install',
			icon: iconCertified
		},
		{
			title: 'Financing from $0 down',
			detail: 'Terms from 12 to 120 months, approval in minutes',
			icon: iconPayments
		}
	] satisfies TrustSignal[]
};

export const services: Service[] = [
	{
		estimateService: 'replacement',
		title: 'Roof replacement',
		description:
			'Tear-off to final walk-through in as little as two days, with impact-rated shingles or standing-seam metal.',
		icon: iconRoofing
	},
	{
		estimateService: 'repair',
		title: 'Repairs',
		description:
			'Missing shingles, leaks around chimneys and vents, damaged flashing. Fixed fast, before water gets in.',
		icon: iconHandyman
	},
	{
		estimateService: 'storm-damage',
		title: 'Storm and hail damage',
		description:
			'We photograph every bruise and crack, meet your adjuster on the roof and handle the paperwork with you.',
		icon: iconThunderstorm
	},
	{
		estimateService: 'inspection',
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
			title: 'Licensed, bonded and insured',
			description: 'Licensed by each city we work in, with permits pulled for every job.'
		}
	] satisfies Commitment[],
	icon: iconCheckCircle
};

export const projectsSection = {
	title: 'Recent projects',
	lead: 'A few of the roofs we have finished across the Front Range this year.',
	seeAll: 'See all our work'
};

export const estimateSection = {
	title: 'Request a free estimate',
	lead: 'Tell us about your roof and we will call you within one business day to set up a free inspection.',
	startTitle: 'Four quick questions',
	startText: 'Pick a service, tell us how soon and leave a number. It takes about a minute.',
	callTitle: 'Prefer to talk?',
	icon: iconConstruction
};

// Example reviews for a fictional company. A fork must replace these with real, attributable reviews
// (and can then link to its Google profile); the on-page note says they are examples until it does.
export const reviewsSection = {
	title: 'What neighbors say',
	lead: 'Homeowners across the Front Range on working with our crew.',
	exampleNote: 'Example reviews for this demo site.',
	reviews: [
		{
			name: 'Dana M.',
			town: 'Arvada',
			month: '2026-09',
			rating: 5,
			job: 'Hail damage replacement',
			text: 'They met our adjuster on the roof and walked him through every photo. The claim was approved that week and the new roof was on in two days.'
		},
		{
			name: 'Luis R.',
			town: 'Fort Collins',
			month: '2026-07',
			rating: 5,
			job: 'Leak repair',
			text: 'A leak around the chimney after a storm. They came out the next morning, fixed the flashing and sent photos of the work. Fair price, no upsell.'
		},
		{
			name: 'Priya S.',
			town: 'Castle Rock',
			month: '2026-05',
			rating: 5,
			job: 'Pre-purchase inspection',
			text: 'The written report gave us real numbers to negotiate with before closing. They told us plainly the roof had ten good years left.'
		},
		{
			name: 'Tom and Erin K.',
			town: 'Golden',
			month: '2026-04',
			rating: 4,
			job: 'Standing-seam metal roof',
			text: 'Rain pushed the start back two days, but the crew kept us posted and left the yard cleaner than they found it. The roof looks great.'
		}
	] satisfies Review[]
};

export const processSection = {
	title: 'How it works',
	lead: 'Four steps, and you know the price before any work starts.',
	steps: [
		{
			title: 'Request an estimate',
			description:
				'Tell us about your roof in about a minute. We call back within one business day.'
		},
		{
			title: 'Free roof inspection',
			description:
				'We get on the roof, photograph what we find and show you the photos on the spot.'
		},
		{
			title: 'Written estimate',
			description: 'An itemized price on paper, and help with your insurance claim if there is one.'
		},
		{
			title: 'Install and warranty',
			description:
				'Most roofs take one or two days. You get a 10-year workmanship warranty in writing.'
		}
	] satisfies Step[]
};

export const areaSection = {
	title: 'Where we work',
	lead: 'Based in Golden, working along the Front Range.',
	towns: [
		'Denver',
		'Golden',
		'Arvada',
		'Lakewood',
		'Boulder',
		'Longmont',
		'Loveland',
		'Fort Collins',
		'Littleton',
		'Castle Rock'
	],
	note: 'Not on the list? Call us. We probably come to you.'
};

export const faqSection = {
	title: 'Common questions',
	questions: [
		{
			question: 'Is the inspection really free?',
			answer:
				'Yes. We inspect the roof, show you photos and give you a written estimate at no charge, whether or not you hire us.'
		},
		{
			question: 'Will my insurance cover hail damage?',
			answer:
				'Most homeowner policies cover hail and wind damage, less your deductible. We document the damage and meet your adjuster, but your insurer makes the decision.'
		},
		{
			question: 'How long does a roof replacement take?',
			answer:
				'Most homes take one or two days once materials arrive. Steep, large or metal roofs can take longer, and we tell you up front.'
		},
		{
			question: 'How soon can you come out?',
			answer:
				'Inspections are usually within a few days. If your roof is leaking now, call us at any hour: the phone is answered day and night, and we will come out for an emergency tarp.'
		},
		{
			question: 'Do you offer financing?',
			answer:
				'Yes, through a lending partner: $0 down, terms from 12 to 120 months and approval in minutes. Your written estimate shows the monthly payment next to the full price.'
		}
	] satisfies Question[]
};
