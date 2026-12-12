import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import EstimateForm from './EstimateForm.svelte';

const ENDPOINT = 'https://forms.example.com/f/abc123';

function renderForm(props: { endpoint?: string; fetch?: typeof fetch } = {}) {
	const user = userEvent.setup();
	render(EstimateForm, { endpoint: '', fetch: vi.fn<typeof fetch>(), ...props });
	return { user };
}

async function fillValidRequest(user: ReturnType<typeof userEvent.setup>) {
	await user.type(screen.getByRole('textbox', { name: /^Name/ }), 'Jordan Rivera');
	await user.type(screen.getByRole('textbox', { name: /^Phone/ }), '303-555-0199');
	await user.type(screen.getByRole('textbox', { name: /^ZIP code/ }), '80401');
	await user.selectOptions(screen.getByRole('combobox', { name: /^Service needed/ }), 'repair');
}

const sendButton = () => screen.getByRole('button', { name: 'Send request' });

describe('EstimateForm', () => {
	it('shows bots that fill the hidden website field a confirmation without sending anything', async () => {
		const fetch = vi.fn<typeof globalThis.fetch>();
		const { user } = renderForm({ endpoint: ENDPOINT, fetch });
		await fillValidRequest(user);
		const honeypot = document.querySelector<HTMLInputElement>('input[name="website"]');
		if (!honeypot) throw new Error('honeypot field missing');

		await user.type(honeypot, 'https://spam.example');
		await user.click(sendButton());

		expect(await screen.findByRole('heading', { name: 'Request sent' })).toBeInTheDocument();
		expect(fetch).not.toHaveBeenCalled();
	});

	it('labels every field and marks optional ones', () => {
		renderForm();

		expect(screen.getByRole('textbox', { name: /^Name/ })).toBeRequired();
		expect(screen.getByRole('textbox', { name: /^Phone/ })).toBeRequired();
		expect(screen.getByRole('textbox', { name: 'Email (optional)' })).not.toBeRequired();
		expect(screen.getByRole('textbox', { name: /^ZIP code/ })).toBeRequired();
		expect(screen.getByRole('combobox', { name: /^Service needed/ })).toBeRequired();
		expect(
			screen.getByRole('textbox', { name: 'Tell us about your roof (optional)' })
		).toBeInTheDocument();
	});

	it('shows an error under each invalid field and focuses the first one', async () => {
		const { user } = renderForm();

		await user.click(sendButton());

		const name = screen.getByRole('textbox', { name: /^Name/ });
		expect(name).toHaveAttribute('aria-invalid', 'true');
		expect(name).toHaveAccessibleDescription('Enter your name');
		expect(screen.getByRole('textbox', { name: /^ZIP code/ })).toHaveAccessibleDescription(
			'Enter a 5-digit ZIP code'
		);
		expect(name).toHaveFocus();
	});

	it('clears an error as soon as the field becomes valid', async () => {
		const { user } = renderForm();
		await user.click(sendButton());
		const zip = screen.getByRole('textbox', { name: /^ZIP code/ });

		await user.type(zip, '80401');

		expect(zip).not.toHaveAttribute('aria-invalid', 'true');
		expect(zip).not.toHaveAccessibleDescription('Enter a 5-digit ZIP code');
	});

	it('does not send anything while the form is invalid', async () => {
		const fetchSpy = vi.fn<typeof fetch>();
		const { user } = renderForm({ endpoint: ENDPOINT, fetch: fetchSpy });

		await user.click(sendButton());

		expect(fetchSpy).not.toHaveBeenCalled();
	});

	it('confirms a sent request and moves focus to the confirmation', async () => {
		const fetchSpy = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 200 }));
		const { user } = renderForm({ endpoint: ENDPOINT, fetch: fetchSpy });
		await fillValidRequest(user);

		await user.click(sendButton());

		const confirmation = await screen.findByRole('heading', { name: 'Request sent' });
		expect(confirmation).toHaveFocus();
		expect(screen.getByText(/call you at 303-555-0199/)).toBeInTheDocument();
		expect(screen.queryByText(/Demo mode/)).not.toBeInTheDocument();
	});

	it('says so when it runs in demo mode without an endpoint', async () => {
		const { user } = renderForm();
		await fillValidRequest(user);

		await user.click(sendButton());

		expect(await screen.findByRole('heading', { name: 'Request sent' })).toBeInTheDocument();
		expect(screen.getByText(/Demo mode/)).toBeInTheDocument();
	});

	it('keeps what the visitor typed and offers the phone number when sending fails', async () => {
		const fetchSpy = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 500 }));
		const { user } = renderForm({ endpoint: ENDPOINT, fetch: fetchSpy });
		await fillValidRequest(user);

		await user.click(sendButton());

		expect(await screen.findByRole('alert')).toHaveTextContent(
			"We couldn't send your request. Call 303-555-0142 or try again."
		);
		expect(screen.getByRole('textbox', { name: /^Name/ })).toHaveValue('Jordan Rivera');
	});

	it('disables the button and shows progress while sending', async () => {
		let resolveResponse: (response: Response) => void = () => {};
		const fetchSpy = vi
			.fn<typeof fetch>()
			.mockReturnValue(new Promise((resolve) => (resolveResponse = resolve)));
		const { user } = renderForm({ endpoint: ENDPOINT, fetch: fetchSpy });
		await fillValidRequest(user);

		await user.click(sendButton());

		const sending = screen.getByRole('button', { name: /Sending/ });
		expect(sending).toBeDisabled();
		resolveResponse(new Response(null, { status: 200 }));
		expect(await screen.findByRole('heading', { name: 'Request sent' })).toBeInTheDocument();
	});
});
