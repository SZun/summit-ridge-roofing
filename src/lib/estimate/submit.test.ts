import { describe, expect, it, vi } from 'vitest';
import type { EstimateRequest } from './fields';
import { submitEstimateRequest } from './submit';

const request: EstimateRequest = {
	name: 'Jordan Rivera',
	phone: '303-555-0199',
	email: 'jordan@example.com',
	zip: '80401',
	service: 'repair',
	message: 'A few shingles blew off.',
	insurance: 'yes',
	timing: 'leaking-now',
	website: ''
};

const ENDPOINT = 'https://forms.example.com/f/abc123';

describe('submitEstimateRequest', () => {
	it('reports demo mode and sends nothing when no endpoint is configured', async () => {
		const fetchSpy = vi.fn<typeof fetch>();

		const result = await submitEstimateRequest(request, { endpoint: '', fetch: fetchSpy });

		expect(result).toEqual({ status: 'demo' });
		expect(fetchSpy).not.toHaveBeenCalled();
	});

	it('posts the request as JSON without the honeypot field', async () => {
		const fetchSpy = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 200 }));

		await submitEstimateRequest(request, { endpoint: ENDPOINT, fetch: fetchSpy });

		const [url, init] = fetchSpy.mock.calls[0];
		expect(url).toBe(ENDPOINT);
		expect(init?.method).toBe('POST');
		expect(init?.headers).toEqual({
			'Content-Type': 'application/json',
			Accept: 'application/json'
		});
		expect(JSON.parse(init?.body as string)).toEqual({
			name: 'Jordan Rivera',
			phone: '303-555-0199',
			email: 'jordan@example.com',
			zip: '80401',
			service: 'Repair',
			insurance: 'Yes, I have or will file a claim',
			timing: 'It is leaking now',
			message: 'A few shingles blew off.'
		});
	});

	it('reports success when the endpoint accepts the request', async () => {
		const fetchSpy = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 201 }));

		expect(await submitEstimateRequest(request, { endpoint: ENDPOINT, fetch: fetchSpy })).toEqual({
			status: 'sent'
		});
	});

	it('reports a failure when the endpoint rejects the request', async () => {
		const fetchSpy = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 500 }));

		expect(await submitEstimateRequest(request, { endpoint: ENDPOINT, fetch: fetchSpy })).toEqual({
			status: 'failed'
		});
	});

	it('reports a failure when the network request throws', async () => {
		const fetchSpy = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('Failed to fetch'));

		expect(await submitEstimateRequest(request, { endpoint: ENDPOINT, fetch: fetchSpy })).toEqual({
			status: 'failed'
		});
	});
});
