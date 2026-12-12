import { render, screen, within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import About from './About.svelte';
import ActionBar from './ActionBar.svelte';
import Hero from './Hero.svelte';
import ProjectGallery from './ProjectGallery.svelte';
import Services from './Services.svelte';
import SiteFooter from './SiteFooter.svelte';
import TopAppBar from './TopAppBar.svelte';

describe('TopAppBar', () => {
	it('offers the wordmark, section links and both ways to get in touch', () => {
		render(TopAppBar);

		const banner = screen.getByRole('banner');
		expect(within(banner).getByRole('link', { name: 'Summit Ridge Roofing home' })).toHaveAttribute(
			'href',
			'#top'
		);
		const nav = within(banner).getByRole('navigation', { name: 'Sections' });
		expect(
			within(nav)
				.getAllByRole('link')
				.map((link) => link.getAttribute('href'))
		).toEqual(['#services', '#about', '#projects']);
		expect(within(banner).getByRole('link', { name: 'Call 303-555-0142' })).toHaveAttribute(
			'href',
			'tel:+13035550142'
		);
		expect(within(banner).getByRole('link', { name: 'Get estimate' })).toHaveAttribute(
			'href',
			'#estimate'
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
		expect(screen.getByRole('link', { name: 'Get a free estimate' })).toHaveAttribute(
			'href',
			'#estimate'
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
		expect(screen.getByRole('link', { name: 'Book a free inspection' })).toHaveAttribute(
			'href',
			'#estimate'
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

describe('ActionBar', () => {
	it('offers a call link and a link to the estimate form', () => {
		render(ActionBar, { visible: true });

		const bar = screen.getByRole('navigation', { name: 'Quick actions' });
		expect(within(bar).getByRole('link', { name: /^Call/ })).toHaveAttribute(
			'href',
			'tel:+13035550142'
		);
		expect(within(bar).getByRole('link', { name: 'Free estimate' })).toHaveAttribute(
			'href',
			'#estimate'
		);
		expect(bar.inert).toBe(false);
	});

	it('is inert while hidden, so its links leave the tab order and the accessibility tree', () => {
		render(ActionBar, { visible: false });

		// jsdom has no `inert` attribute reflection; the e2e test checks the attribute in real browsers.
		expect(screen.getByRole('navigation', { name: 'Quick actions', hidden: true }).inert).toBe(
			true
		);
	});
});
