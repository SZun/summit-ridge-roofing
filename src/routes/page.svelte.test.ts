import { render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import AboutPage from './about/+page.svelte';
import HomePage from './+page.svelte';
import ProjectsPage from './projects/+page.svelte';
import ServicesPage from './services/+page.svelte';

// SvelteKit's generated env module reads a dev-server global that doesn't exist under Vitest.
vi.mock('$app/env/public', () => ({ PUBLIC_CONTACT_ENDPOINT: '' }));

const headings = (level: number) =>
	screen.getAllByRole('heading', { level }).map((heading) => heading.textContent?.trim());

describe('home page', () => {
	it('leads with the hero and summarizes the business in reading order', () => {
		render(HomePage);

		expect(headings(1)).toEqual(['Roofs built for Front Range hail']);
		expect(headings(2)).toEqual([
			'What we do',
			'Recent projects',
			'What neighbors say',
			'How it works',
			'Request a free estimate'
		]);
	});

	it('shows trust signals and project photos before asking for anything', () => {
		render(HomePage);

		expect(screen.getByRole('list', { name: 'Why homeowners choose us' })).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'See all our work' })).toBeInTheDocument();
	});

	it('has no second estimate form: every estimate link starts the same flow', () => {
		render(HomePage);

		expect(screen.queryByRole('form')).not.toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'Start your free estimate' })).toBeInTheDocument();
	});
});

describe('services page', () => {
	it('is headed by the services, then how it works and common questions', () => {
		render(ServicesPage);

		expect(headings(1)).toEqual(['What we do']);
		expect(headings(2)).toEqual(['How it works', 'Common questions']);
	});
});

describe('projects page', () => {
	it('is headed by recent projects, followed by reviews', () => {
		render(ProjectsPage);

		expect(headings(1)).toEqual(['Recent projects']);
		expect(headings(2)).toEqual(['What neighbors say']);
	});
});

describe('about page', () => {
	it('is headed by the story, then where we work and how to get in touch', () => {
		render(AboutPage);

		expect(headings(1)).toEqual(['A local crew since 2009']);
		expect(headings(2)).toEqual(['Where we work', 'Request a free estimate']);
	});
});
