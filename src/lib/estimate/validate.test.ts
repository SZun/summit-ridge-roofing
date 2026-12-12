import { describe, expect, it } from 'vitest';
import { emptyEstimateRequest, type EstimateRequest } from './fields';
import { validateEstimateRequest } from './validate';

const validRequest: EstimateRequest = {
	name: 'Jordan Rivera',
	phone: '303-555-0199',
	email: '',
	zip: '80401',
	service: 'storm-damage',
	message: '',
	insurance: '',
	timing: '',
	website: ''
};

function withChanges(changes: Partial<EstimateRequest>): EstimateRequest {
	return { ...validRequest, ...changes };
}

describe('validateEstimateRequest', () => {
	it('accepts a complete request with optional fields left empty', () => {
		expect(validateEstimateRequest(validRequest)).toEqual({ isValid: true, errors: {} });
	});

	it('reports every required field on an empty form', () => {
		const { isValid, errors } = validateEstimateRequest(emptyEstimateRequest());

		expect(isValid).toBe(false);
		expect(Object.keys(errors).sort()).toEqual(['name', 'phone', 'service', 'zip']);
	});

	it('treats a whitespace-only name as missing', () => {
		expect(validateEstimateRequest(withChanges({ name: '   ' })).errors.name).toBe(
			'Enter your name'
		);
	});

	it.each(['555-0199', '303-555-01999', 'call me'])('rejects the phone number "%s"', (phone) => {
		expect(validateEstimateRequest(withChanges({ phone })).errors.phone).toBe(
			'Enter your phone number, like 303-555-0142'
		);
	});

	it.each(['(303) 555-0199', '303.555.0199', '+1 303 555 0199'])(
		'accepts the phone format "%s"',
		(phone) => {
			expect(validateEstimateRequest(withChanges({ phone })).errors.phone).toBeUndefined();
		}
	);

	it.each(['8040', '804011', 'abcde'])('rejects the ZIP code "%s"', (zip) => {
		expect(validateEstimateRequest(withChanges({ zip })).errors.zip).toBe(
			'Enter a 5-digit ZIP code'
		);
	});

	it('rejects an email address that is filled in but malformed', () => {
		expect(validateEstimateRequest(withChanges({ email: 'jordan@' })).errors.email).toBe(
			'Enter an email like name@example.com, or leave it blank'
		);
	});

	it('accepts a well-formed optional email address', () => {
		expect(
			validateEstimateRequest(withChanges({ email: 'jordan@example.com' })).errors.email
		).toBeUndefined();
	});

	it('requires a service from the list', () => {
		expect(validateEstimateRequest(withChanges({ service: '' })).errors.service).toBe(
			'Choose the service you need'
		);
	});

	it('rejects a service that is not offered', () => {
		expect(validateEstimateRequest(withChanges({ service: 'pool-cleaning' })).isValid).toBe(false);
	});

	it('rejects submissions where the hidden honeypot field was filled in', () => {
		expect(validateEstimateRequest(withChanges({ website: 'http://spam.example' })).isSpam).toBe(
			true
		);
	});
});
