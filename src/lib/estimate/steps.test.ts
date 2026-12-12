import { describe, expect, it } from 'vitest';
import { emptyEstimateRequest, type EstimateRequest } from './fields';
import { errorsForStep, isUrgent, stepAfter, stepBefore, stepsFor, withService } from './steps';

const requestWith = (changes: Partial<EstimateRequest>): EstimateRequest => ({
	...emptyEstimateRequest(),
	...changes
});

describe('stepsFor', () => {
	it('asks about an insurance claim for storm damage and replacements', () => {
		for (const service of ['storm-damage', 'replacement']) {
			expect(stepsFor(requestWith({ service }))).toEqual([
				'service',
				'insurance',
				'timing',
				'contact',
				'review'
			]);
		}
	});

	it('skips the insurance question for other services and before one is chosen', () => {
		for (const service of ['repair', 'inspection', 'not-sure', '']) {
			expect(stepsFor(requestWith({ service }))).toEqual([
				'service',
				'timing',
				'contact',
				'review'
			]);
		}
	});
});

describe('stepAfter and stepBefore', () => {
	const repair = requestWith({ service: 'repair' });
	const storm = requestWith({ service: 'storm-damage' });

	it('walk forward through the steps that apply', () => {
		expect(stepAfter('service', repair)).toBe('timing');
		expect(stepAfter('service', storm)).toBe('insurance');
		expect(stepAfter('contact', repair)).toBe('review');
	});

	it('walk back the same way', () => {
		expect(stepBefore('timing', repair)).toBe('service');
		expect(stepBefore('timing', storm)).toBe('insurance');
	});

	it('stop at both ends', () => {
		expect(stepBefore('service', repair)).toBeUndefined();
		expect(stepAfter('review', repair)).toBeUndefined();
	});
});

describe('errorsForStep', () => {
	it('requires a service before leaving the first step', () => {
		expect(errorsForStep('service', emptyEstimateRequest())).toEqual({
			service: 'Choose the service you need'
		});
		expect(errorsForStep('service', requestWith({ service: 'repair' }))).toEqual({});
	});

	it('lets the optional insurance and timing questions be skipped', () => {
		expect(errorsForStep('insurance', emptyEstimateRequest())).toEqual({});
		expect(errorsForStep('timing', emptyEstimateRequest())).toEqual({});
	});

	it('reports only contact fields on the contact step', () => {
		const errors = errorsForStep('contact', requestWith({ email: 'nope' }));

		expect(Object.keys(errors).sort()).toEqual(['email', 'name', 'phone', 'zip']);
	});

	it('reports everything still wrong on the review step', () => {
		expect(Object.keys(errorsForStep('review', emptyEstimateRequest())).sort()).toEqual([
			'name',
			'phone',
			'service',
			'zip'
		]);
	});
});

describe('withService', () => {
	it('sets the service', () => {
		expect(withService(emptyEstimateRequest(), 'repair').service).toBe('repair');
	});

	it('drops the insurance answer when the new service never asks for it', () => {
		const storm = requestWith({ service: 'storm-damage', insurance: 'yes' });

		expect(withService(storm, 'inspection').insurance).toBe('');
		expect(withService(storm, 'replacement').insurance).toBe('yes');
	});
});

describe('isUrgent', () => {
	it('is true only for a roof that is leaking now', () => {
		expect(isUrgent(requestWith({ timing: 'leaking-now' }))).toBe(true);
		expect(isUrgent(requestWith({ timing: 'planning' }))).toBe(false);
		expect(isUrgent(emptyEstimateRequest())).toBe(false);
	});
});
