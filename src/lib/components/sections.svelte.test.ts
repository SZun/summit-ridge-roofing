import { render, screen, within } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import About from './About.svelte';
import BottomNav from './BottomNav.svelte';
import EstimateSection from './EstimateSection.svelte';
import Faq from './Faq.svelte';
import Hero from './Hero.svelte';
import HowItWorks from './HowItWorks.svelte';
import ProjectGallery from './ProjectGallery.svelte';
import Reviews from './Reviews.svelte';
import ServiceArea from './ServiceArea.svelte';
import Services from './Services.svelte';
import SiteFooter from './SiteFooter.svelte';
import TopAppBar from './TopAppBar.svelte';
import TrustBar from './TrustBar.svelte';

// The tests render as if the visitor were on the Services page.
vi.mock('$app/state', () => ({ page: { state: {}, route: { id: '/services' } } }));

const hrefOf = (link: HTMLElement) => link.getAttribute('href') ?? '';

describe('TopAppBar', () => {
	it('offers the wordmark, links to the pages and both ways to get in touch', () => {
		render(TopAppBar);

		const banner = screen.getByRole('banner');
		expect(hrefOf(within(banner).getByRole('link', { name: 'Summit Ridge Roofing home' }))).toMatch(
			/\/$/
		);
		const nav = within(banner).getByRole('navigation', { name: 'Site pages' });
		const links = within(nav).getAllByRole('link');
		expect(links.map((link) => link.textContent?.trim())).toEqual([
			'Services',
			'Our work',
			'About'
		]);
		expect(links.map(hrefOf)).toEqual([
			expect.stringMatching(/\/services$/),
			expect.stringMatching(/\/projects$/),
			expect.stringMatching(/\/about$/)
		]);
		expect(within(nav).getByRole('link', { current: 'page' })).toHaveTextContent('Services');
		expect(within(banner).getByRole('link', { name: 'Call 303-555-0142' })).toHaveAttribute(
			'href',
			'tel:+13035550142'
		);
		expect(hrefOf(within(banner).getByRole('link', { name: 'Get estimate' }))).toMatch(
			/\/#estimate$/
		);
	});

	it('lets keyboard users skip straight to the content', () => {
		render(TopAppBar);

		expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
	});
});

describe('Hero', () => {
	it('leads with the headline and the two primary actions', () => {
		render(Hero);

		expect(
			screen.getByRole('heading', { level: 1, name: 'Roofs built for Front Range hail' })
		).toBeInTheDocument();
		expect(hrefOf(screen.getByRole('link', { name: 'Get a free estimate' }))).toMatch(
			/\/#estimate$/
		);
		expect(screen.getByRole('link', { name: 'Call 303-555-0142' })).toHaveAttribute(
			'href',
			'tel:+13035550142'
		);
	});

	it('shows a described photo with no badge floating over it', () => {
		render(Hero);

		expect(screen.getByRole('img', { name: /house/i })).toBeInTheDocument();
		expect(screen.queryByText('Licensed and insured')).not.toBeInTheDocument();
		expect(screen.queryByText('10-year warranty')).not.toBeInTheDocument();
	});
});

describe('Services', () => {
	it('can head a page of its own', () => {
		render(Services, { headingLevel: 1 });

		expect(screen.getByRole('heading', { level: 1, name: 'What we do' })).toBeInTheDocument();
	});

	it('presents the four services as headed cards', () => {
		render(Services);

		const section = screen.getByRole('region', { name: 'What we do' });
		const cards = within(within(section).getByRole('list')).getAllByRole('listitem');
		expect(
			cards.map((card) => within(card).getByRole('heading', { level: 3 }).textContent?.trim())
		).toEqual(['Roof replacement', 'Repairs', 'Storm and hail damage', 'Inspections']);
	});

	it('invites storm-damage visitors to book an inspection', () => {
		render(Services);

		expect(screen.getByRole('heading', { name: 'Hail in your neighborhood?' })).toBeInTheDocument();
		expect(hrefOf(screen.getByRole('link', { name: 'Book a free inspection' }))).toMatch(
			/\/#estimate$/
		);
	});
});

describe('About', () => {
	it('tells the story and lists four commitments', () => {
		render(About);

		const section = screen.getByRole('region', { name: 'A local crew since 2009' });
		const commitments = within(section).getByRole('list', { name: 'What you can count on' });
		expect(within(commitments).getAllByRole('listitem')).toHaveLength(4);
	});
});

describe('ProjectGallery', () => {
	it('shows captioned project photos with alt text', () => {
		render(ProjectGallery);

		const section = screen.getByRole('region', { name: 'Recent projects' });
		const figures = within(section).getAllByRole('figure');
		expect(figures.length).toBeGreaterThanOrEqual(4);
		for (const figure of figures) {
			expect(within(figure).getByRole('img')).toHaveAccessibleName();
		}
		expect(screen.queryByRole('link', { name: 'See all our work' })).not.toBeInTheDocument();
	});

	it('can preview three projects and lead to the rest', () => {
		render(ProjectGallery, { isPreview: true });

		const section = screen.getByRole('region', { name: 'Recent projects' });
		expect(within(section).getAllByRole('figure')).toHaveLength(3);
		expect(hrefOf(within(section).getByRole('link', { name: 'See all our work' }))).toMatch(
			/\/projects$/
		);
	});
});

describe('SiteFooter', () => {
	it('lists contact details, the license and photo credits', () => {
		render(SiteFooter);

		const footer = screen.getByRole('contentinfo');
		expect(within(footer).getByText(/1420 Example Way/)).toBeInTheDocument();
		expect(within(footer).getByRole('link', { name: 'Unsplash' })).toBeInTheDocument();
	});

	it('names the cities that license it, because Colorado has no statewide roofing license', () => {
		render(SiteFooter);

		const footer = screen.getByRole('contentinfo');
		expect(within(footer).getByText(/Licensed in Denver, Golden and Boulder/)).toBeInTheDocument();
		expect(within(footer).queryByText(/Colorado roofing license/)).not.toBeInTheDocument();
		expect(within(footer).getByRole('link', { name: 'Unsplash' })).toHaveAttribute(
			'href',
			'https://unsplash.com'
		);
	});
});

describe('BottomNav', () => {
	it('links to the four pages and marks the one the visitor is on', () => {
		render(BottomNav);

		const nav = screen.getByRole('navigation', { name: 'Pages' });
		const links = within(nav).getAllByRole('link');
		expect(links.map((link) => link.textContent?.trim())).toEqual([
			'Home',
			'Services',
			'Our work',
			'About'
		]);
		expect(hrefOf(links[0])).toMatch(/\/$/);
		expect(hrefOf(links[2])).toMatch(/\/projects$/);
		expect(within(nav).getByRole('link', { current: 'page' })).toHaveTextContent('Services');
	});

	it('keeps a free estimate one tap away', () => {
		render(BottomNav);

		expect(hrefOf(screen.getByRole('link', { name: 'Free estimate' }))).toMatch(/\/#estimate$/);
	});
});

describe('Reviews', () => {
	it('shows dated, rated reviews with who wrote them and where', () => {
		render(Reviews);

		const section = screen.getByRole('region', { name: 'What neighbors say' });
		const reviews = within(within(section).getByRole('list')).getAllByRole('listitem');
		expect(reviews.length).toBeGreaterThanOrEqual(3);
		for (const review of reviews) {
			expect(within(review).getByRole('img', { name: /^\d out of 5 stars$/ })).toBeInTheDocument();
			expect(within(review).getByRole('time')).toHaveAttribute(
				'datetime',
				expect.stringMatching(/^\d{4}-\d{2}$/)
			);
		}
	});

	it('says the reviews are examples, so nobody mistakes them for real customers', () => {
		render(Reviews);

		expect(screen.getByText(/Example reviews/)).toBeInTheDocument();
	});
});

describe('HowItWorks', () => {
	it('lists the four steps from request to warranty, in order', () => {
		render(HowItWorks);

		const section = screen.getByRole('region', { name: 'How it works' });
		const steps = within(within(section).getByRole('list')).getAllByRole('listitem');
		expect(
			steps.map((step) => within(step).getByRole('heading', { level: 3 }).textContent?.trim())
		).toEqual([
			'Request an estimate',
			'Free roof inspection',
			'Written estimate',
			'Install and warranty'
		]);
	});

	it('leaves the numbering to the list, so no step number is read twice', () => {
		render(HowItWorks);

		const section = screen.getByRole('region', { name: 'How it works' });
		for (const step of within(section).getAllByRole('listitem')) {
			expect(step.textContent).not.toMatch(/\d\s*(Request|Free|Written|Install)/);
		}
	});
});

describe('ServiceArea', () => {
	it('lists the towns served', () => {
		render(ServiceArea);

		const section = screen.getByRole('region', { name: 'Where we work' });
		const towns = within(section)
			.getAllByRole('listitem')
			.map((town) => town.textContent?.trim());
		expect(towns).toContain('Denver');
		expect(towns).toContain('Fort Collins');
		expect(towns.length).toBeGreaterThanOrEqual(8);
	});
});

describe('Faq', () => {
	it('answers common questions, each one collapsed until opened', () => {
		render(Faq);

		const section = screen.getByRole('region', { name: 'Common questions' });
		const questions = section.querySelectorAll('details');
		expect(questions.length).toBeGreaterThanOrEqual(4);
		for (const question of questions) {
			expect(question.open).toBe(false);
			expect(question.querySelector('summary')?.textContent?.trim()).toMatch(/\?$/);
		}
	});
});

describe('TrustBar', () => {
	it('sums up the rating, licensing, certification and financing in one list', () => {
		render(TrustBar);

		const signals = within(screen.getByRole('list', { name: 'Why homeowners choose us' }))
			.getAllByRole('listitem')
			.map((signal) => signal.textContent);
		expect(signals).toHaveLength(4);
		expect(signals[0]).toMatch(/4\.8 out of 5/);
		expect(signals[0]).toMatch(/example/i);
		expect(signals[1]).toMatch(/Licensed, bonded and insured/);
		expect(signals[2]).toMatch(/certified/i);
		expect(signals[3]).toMatch(/Financing/);
	});
});

describe('EstimateSection', () => {
	it('starts the one estimate flow instead of holding a second form', () => {
		render(EstimateSection);

		const section = screen.getByRole('region', { name: 'Request a free estimate' });
		expect(hrefOf(within(section).getByRole('link', { name: 'Start your free estimate' }))).toMatch(
			/\/#estimate$/
		);
		expect(within(section).queryByRole('form')).not.toBeInTheDocument();
		expect(within(section).queryByRole('textbox')).not.toBeInTheDocument();
	});

	it('lists weekday and Saturday hours and a storm line that is always answered', () => {
		render(EstimateSection);

		const section = screen.getByRole('region', { name: 'Request a free estimate' });
		expect(within(section).getByText(/Mon–Fri 7am–6pm, Sat 8am–2pm/)).toBeInTheDocument();
		expect(within(section).getByText(/24 hours a day/)).toBeInTheDocument();
	});
});
