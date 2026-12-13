import { render, screen, within } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadDraft } from '#lib/estimate/draft.ts';
import type { EstimateSheetHandle } from '#lib/estimate/steps.ts';
import EstimateSheet from './EstimateSheet.svelte';

vi.mock('$app/navigation', () => ({ goto: vi.fn() }));
vi.mock('$app/state', () => ({ page: { state: {}, url: new URL('http://localhost/') } }));

// jsdom has no modal dialogs; opening and closing the element is enough for these tests.
beforeAll(() => {
	HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
		this.setAttribute('open', '');
	};
	HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
		this.removeAttribute('open');
		this.dispatchEvent(new Event('close'));
	};
});

beforeEach(() => {
	sessionStorage.clear();
});

async function openSheet(service?: string) {
	const user = userEvent.setup();
	const fetch = vi.fn<typeof globalThis.fetch>();
	const { component } = render(EstimateSheet, { endpoint: '', fetch });
	(component as EstimateSheetHandle).show(service);
	const sheet = await screen.findByRole('dialog', { name: 'Free estimate' });
	return { user, sheet, fetch };
}

const next = () => screen.getByRole('button', { name: 'Next' });
const stepHeading = (name: string) => screen.findByRole('heading', { level: 2, name });

async function fillContact(user: ReturnType<typeof userEvent.setup>) {
	await user.type(screen.getByRole('textbox', { name: /^Full name/ }), 'Jordan Rivera');
	await user.type(screen.getByRole('textbox', { name: /^Mobile number/ }), '303-555-0199');
	await user.type(screen.getByRole('textbox', { name: /^ZIP code/ }), '80401');
}

describe('EstimateSheet', () => {
	it('opens on the first of four steps and moves focus to its question', async () => {
		const { sheet } = await openSheet();

		expect(within(sheet).getByText('Step 1 of 4')).toBeInTheDocument();
		expect(await stepHeading('What do you need?')).toHaveFocus();
	});

	it('asks for a service before moving on', async () => {
		const { user } = await openSheet();

		await user.click(next());

		expect(screen.getByText('Choose the service you need')).toBeInTheDocument();
		expect(screen.getByText('Step 1 of 4')).toBeInTheDocument();
	});

	it('opens with a service already chosen when one is passed in', async () => {
		await openSheet('repair');

		expect(screen.getByRole('radio', { name: 'Repair' })).toBeChecked();
	});

	it('adds an insurance question for storm damage', async () => {
		const { user } = await openSheet();

		await user.click(screen.getByRole('radio', { name: 'Storm or hail damage' }));
		await user.click(next());

		expect(await stepHeading('Is this an insurance claim?')).toHaveFocus();
		expect(screen.getByText('Step 2 of 5')).toBeInTheDocument();
	});

	it('suggests calling when the roof is leaking now', async () => {
		const { user } = await openSheet('repair');
		await user.click(next());

		await user.click(screen.getByRole('radio', { name: 'It is leaking now' }));

		expect(screen.getByRole('link', { name: /^Call 303-555-0142/ })).toHaveAttribute(
			'href',
			'tel:+13035550142'
		);
	});

	it('goes back a step without losing the answer', async () => {
		const { user } = await openSheet('repair');
		await user.click(next());

		await user.click(screen.getByRole('button', { name: 'Back' }));

		expect(await stepHeading('What do you need?')).toBeInTheDocument();
		expect(screen.getByRole('radio', { name: 'Repair' })).toBeChecked();
	});

	it('explains what is wrong with the contact details before the review', async () => {
		const { user } = await openSheet('repair');
		await user.click(next());
		await user.click(next());

		await user.click(next());

		expect(screen.getByText('Enter a 5-digit ZIP code')).toBeInTheDocument();
		expect(screen.getByRole('textbox', { name: /^Full name/ })).toHaveFocus();
	});

	it('shows the answers for review, sends them and says what happens next', async () => {
		const { user, fetch } = await openSheet('repair');
		await user.click(next());
		await user.click(screen.getByRole('radio', { name: 'Within a month' }));
		await user.click(next());
		await fillContact(user);
		await user.click(next());

		expect(await stepHeading('Check your details')).toHaveFocus();
		expect(screen.getByText('Jordan Rivera')).toBeInTheDocument();
		expect(screen.getByText('Within a month')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Send request' }));

		expect(await stepHeading('Request sent')).toHaveFocus();
		expect(screen.getByText(/Demo mode: nothing was sent/)).toBeInTheDocument();
		expect(screen.getByText('Free roof inspection')).toBeInTheDocument();
		expect(fetch).not.toHaveBeenCalled();
		expect(loadDraft(sessionStorage).name).toBe('');
	});

	it('lets the visitor edit an answer from the review', async () => {
		const { user } = await openSheet('repair');
		await user.click(next());
		await user.click(next());
		await fillContact(user);
		await user.click(next());

		await user.click(screen.getByRole('button', { name: 'Edit service' }));

		expect(await stepHeading('What do you need?')).toHaveFocus();
	});

	it('keeps the answers when the sheet is closed and opened again', async () => {
		const { user } = await openSheet();
		await user.click(screen.getByRole('radio', { name: 'Inspection' }));

		await user.click(screen.getByRole('button', { name: 'Close' }));

		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(loadDraft(sessionStorage).service).toBe('inspection');
	});

	it('keeps the answers and offers a phone call when sending fails', async () => {
		const user = userEvent.setup();
		const fetch = vi.fn<typeof globalThis.fetch>().mockRejectedValue(new Error('offline'));
		const { component } = render(EstimateSheet, { endpoint: 'https://forms.example.com', fetch });
		(component as EstimateSheetHandle).show('repair');
		await user.click(await screen.findByRole('button', { name: 'Next' }));
		await user.click(next());
		await fillContact(user);
		await user.click(next());

		await user.click(screen.getByRole('button', { name: 'Send request' }));

		expect(await screen.findByRole('alert')).toHaveTextContent(/couldn't send your request/);
		expect(screen.getByText('Jordan Rivera')).toBeInTheDocument();
	});

	it('still shows the review when two contact answers are the same text', async () => {
		const { user } = await openSheet('repair');
		await user.click(next());
		await user.click(next());
		await fillContact(user);
		await user.type(screen.getByRole('textbox', { name: /^Anything we should know/ }), '80401');

		await user.click(next());

		expect(await stepHeading('Check your details')).toBeInTheDocument();
		expect(screen.getAllByText('80401')).toHaveLength(2);
	});

	it('announces a missing service to screen readers', async () => {
		const { user } = await openSheet();

		await user.click(next());

		expect(screen.getByRole('alert')).toHaveTextContent('Choose the service you need');
	});

	it('stays open until sending finishes, so the visitor always sees the outcome', async () => {
		const user = userEvent.setup();
		let respond: (response: Response) => void = () => {};
		const fetch = vi.fn<typeof globalThis.fetch>(
			() => new Promise<Response>((resolve) => (respond = resolve))
		);
		const { component } = render(EstimateSheet, { endpoint: 'https://forms.example.com', fetch });
		(component as EstimateSheetHandle).show('repair');
		await user.click(await screen.findByRole('button', { name: 'Next' }));
		await user.click(next());
		await fillContact(user);
		await user.click(next());
		await user.click(screen.getByRole('button', { name: 'Send request' }));

		expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
		const cancel = new Event('cancel', { cancelable: true });
		screen.getByRole('dialog').dispatchEvent(cancel);
		window.dispatchEvent(new PopStateEvent('popstate'));

		expect(cancel.defaultPrevented).toBe(true);
		expect(screen.getByRole('dialog')).toBeInTheDocument();

		respond(new Response(null, { status: 200 }));
		expect(await stepHeading('Request sent')).toBeInTheDocument();
	});

	it('keeps the spam trap away from keyboards, screen readers and autofill', async () => {
		const { user, sheet } = await openSheet('inspection');
		await user.click(next());
		await user.click(next());
		await stepHeading('How do we reach you?');

		const trap = sheet.querySelector<HTMLInputElement>('input[name="website"]');
		expect(trap).toHaveAttribute('tabindex', '-1');
		expect(trap).toHaveAttribute('autocomplete', 'off');
		expect(trap?.closest('[aria-hidden="true"]')).not.toBeNull();
		expect(trap?.closest('[inert]')).not.toBeNull();
	});
});
