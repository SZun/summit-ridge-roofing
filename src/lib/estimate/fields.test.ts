import { describe, expect, it } from 'vitest';
import { serviceLabel } from './fields';

describe('serviceLabel', () => {
	it('returns the readable label for a known service', () => {
		expect(serviceLabel('storm-damage')).toBe('Storm or hail damage');
	});

	it('falls back to the raw value for an unknown service', () => {
		expect(serviceLabel('gutters')).toBe('gutters');
	});
});
