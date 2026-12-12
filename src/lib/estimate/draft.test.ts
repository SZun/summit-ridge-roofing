import { describe, expect, it } from 'vitest';
import { clearDraft, loadDraft, saveDraft } from './draft';
import { emptyEstimateRequest } from './fields';

function memoryStorage(initial: Record<string, string> = {}) {
	const items = new Map(Object.entries(initial));
	return {
		getItem: (key: string) => items.get(key) ?? null,
		setItem: (key: string, value: string) => void items.set(key, value),
		removeItem: (key: string) => void items.delete(key)
	};
}

const brokenStorage = {
	getItem: () => {
		throw new Error('blocked');
	},
	setItem: () => {
		throw new Error('blocked');
	},
	removeItem: () => {
		throw new Error('blocked');
	}
};

describe('estimate draft', () => {
	it('restores what was saved', () => {
		const storage = memoryStorage();
		const request = { ...emptyEstimateRequest(), name: 'Jordan Rivera', service: 'repair' };

		saveDraft(storage, request);

		expect(loadDraft(storage)).toEqual(request);
	});

	it('starts empty when nothing was saved or the saved text is not a draft', () => {
		expect(loadDraft(memoryStorage())).toEqual(emptyEstimateRequest());
		expect(loadDraft(memoryStorage({ 'estimate-draft': '{oops' }))).toEqual(emptyEstimateRequest());
		expect(loadDraft(memoryStorage({ 'estimate-draft': '[1,2]' }))).toEqual(emptyEstimateRequest());
	});

	it('keeps only known text fields from a saved draft', () => {
		const storage = memoryStorage({
			'estimate-draft': JSON.stringify({ name: 'Jordan', zip: 80401, admin: 'yes' })
		});

		expect(loadDraft(storage)).toEqual({ ...emptyEstimateRequest(), name: 'Jordan' });
	});

	it('never keeps the honeypot, so a value autofilled once cannot block a later request', () => {
		const storage = memoryStorage();

		saveDraft(storage, { ...emptyEstimateRequest(), name: 'Jordan', website: 'autofilled' });

		expect(loadDraft(storage)).toEqual({ ...emptyEstimateRequest(), name: 'Jordan' });
		expect(
			loadDraft(memoryStorage({ 'estimate-draft': JSON.stringify({ website: 'old' }) })).website
		).toBe('');
	});

	it('forgets the draft once it is cleared', () => {
		const storage = memoryStorage();
		saveDraft(storage, { ...emptyEstimateRequest(), name: 'Jordan' });

		clearDraft(storage);

		expect(loadDraft(storage)).toEqual(emptyEstimateRequest());
	});

	it('carries on without storage when the browser blocks it', () => {
		expect(() => saveDraft(brokenStorage, emptyEstimateRequest())).not.toThrow();
		expect(() => clearDraft(brokenStorage)).not.toThrow();
		expect(loadDraft(brokenStorage)).toEqual(emptyEstimateRequest());
	});
});
