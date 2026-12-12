import { emptyEstimateRequest, type EstimateRequest } from './fields';

const DRAFT_KEY = 'estimate-draft';

/** The part of Web Storage a draft needs, so tests can pass a plain object. */
export type DraftStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

// Browsers can block storage (private modes, settings); a draft is a convenience, so failures are ignored.

/** Keeps an unfinished estimate request, so closing the sheet by accident loses nothing. */
export function saveDraft(storage: DraftStorage, request: EstimateRequest): void {
	try {
		storage.setItem(DRAFT_KEY, JSON.stringify({ ...request, website: '' }));
	} catch {
		// Nothing to do: the visitor simply has no saved draft.
	}
}

export function clearDraft(storage: DraftStorage): void {
	try {
		storage.removeItem(DRAFT_KEY);
	} catch {
		// Nothing to do.
	}
}

/** The saved draft, or an empty request. Anything that is not a known text field is dropped. */
export function loadDraft(storage: DraftStorage): EstimateRequest {
	const request = emptyEstimateRequest();
	const saved = readSaved(storage);
	for (const field of Object.keys(request) as (keyof EstimateRequest)[]) {
		const value = saved[field];
		if (typeof value === 'string') request[field] = value;
	}
	// The honeypot is never restored: a value autofilled once would silently block every later request.
	request.website = '';
	return request;
}

function readSaved(storage: DraftStorage): Record<string, unknown> {
	try {
		const parsed: unknown = JSON.parse(storage.getItem(DRAFT_KEY) ?? '{}');
		return isRecord(parsed) ? parsed : {};
	} catch {
		return {};
	}
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

const noStorage: DraftStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

/** This tab's session storage, or a stand-in that stores nothing when the browser blocks access. */
export function sessionDraftStorage(): DraftStorage {
	try {
		return window.sessionStorage;
	} catch {
		return noStorage;
	}
}
