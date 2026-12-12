import { describe, expect, it } from 'vitest';
import { site, toE164 } from './site';

describe('toE164', () => {
	it('turns a formatted US number into E.164 for tel: links', () => {
		expect(toE164('303-555-0142')).toBe('+13035550142');
	});

	it('ignores spaces, dots and parentheses', () => {
		expect(toE164('(303) 555.0142')).toBe('+13035550142');
	});

	it('keeps an explicit country code instead of adding another', () => {
		expect(toE164('+1 303 555 0142')).toBe('+13035550142');
	});

	it('rejects a number without enough digits', () => {
		expect(() => toE164('555-0142')).toThrow('Expected a 10-digit US phone number');
	});
});

describe('site', () => {
	it('exposes the displayed phone number in E.164 form', () => {
		expect(site.phone.e164).toBe(toE164(site.phone.display));
	});
});
