import { render, screen, within } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import About from './About.svelte';
import BottomNav from './BottomNav.svelte';
import Faq from './Faq.svelte';
import Hero from './Hero.svelte';
import HowItWorks from './HowItWorks.svelte';
import ProjectGallery from './ProjectGallery.svelte';
import Reviews from './Reviews.svelte';
import ServiceArea from './ServiceArea.svelte';
import Services from './Services.svelte';
import SiteFooter from './SiteFooter.svelte';
import TopAppBar from './TopAppBar.svelte';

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
	});
});

describe('SiteFooter', () => {
	it('lists contact details, the license and photo credits', () => {
		render(SiteFooter);

		const footer = screen.getByRole('contentinfo');
		expect(within(footer).getByText(/1420 Example Way/)).toBeInTheDocument();
		expect(within(footer).getByText(/RC-000000/)).toBeInTheDocument();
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
