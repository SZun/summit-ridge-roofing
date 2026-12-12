import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import Page from './+page.svelte';

describe('home page', () => {
	it('renders a single top-level heading', () => {
		render(Page);

		expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
	});

	it('renders a Material call-to-action button', () => {
		render(Page);

		expect(screen.getByRole('link', { name: 'Get a free quote' })).toBeInTheDocument();
	});
});
