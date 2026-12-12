import { render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import Page from './+page.svelte';

// SvelteKit's generated env module reads a dev-server global that doesn't exist under Vitest.
vi.mock('$app/env/public', () => ({ PUBLIC_CONTACT_ENDPOINT: '' }));
vi.mock('$app/navigation', () => ({ pushState: vi.fn() }));
vi.mock('$app/state', () => ({ page: { state: {} } }));

describe('home page', () => {
	it('renders a single top-level heading', () => {
		render(Page);

		expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
	});

	it('includes every section in reading order', () => {
		render(Page);

		expect(
			screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent?.trim())
		).toEqual([
			'What we do',
			'What neighbors say',
			'Recent projects',
			'How it works',
			'A local crew since 2009',
			'Where we work',
			'Common questions',
			'Request a free estimate'
		]);
	});

	it('includes the estimate request form', () => {
		render(Page);

		expect(screen.getByRole('form', { name: 'Estimate request' })).toBeInTheDocument();
	});
});
