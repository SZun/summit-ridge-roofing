import type { EstimateField, EstimateRequest } from './fields';
import { validateEstimateRequest, type EstimateErrors } from './validate';

/** What the page can ask of the estimate sheet (EstimateSheet.svelte). */
export interface EstimateSheetHandle {
	/** Opens the sheet on its first step, optionally with a service already chosen. */
	show(service?: string): void;
}

export type Step = 'service' | 'insurance' | 'timing' | 'contact' | 'review';

/** Jobs an insurer may pay for, so the insurance question is worth asking. */
const CLAIM_SERVICES = ['storm-damage', 'replacement'];

/** The fields a visitor must get right before leaving each step. Review checks them all. */
const REQUIRED_ON_STEP: Record<Step, EstimateField[]> = {
	service: ['service'],
	insurance: [],
	timing: [],
	contact: ['name', 'phone', 'email', 'zip'],
	review: ['service', 'name', 'phone', 'email', 'zip']
};

const asksAboutInsurance = (service: string) => CLAIM_SERVICES.includes(service);

/** The steps of the estimate sheet, in order, for the answers given so far. */
export function stepsFor({ service }: EstimateRequest): Step[] {
	return asksAboutInsurance(service)
		? ['service', 'insurance', 'timing', 'contact', 'review']
		: ['service', 'timing', 'contact', 'review'];
}

export function stepAfter(step: Step, request: EstimateRequest): Step | undefined {
	const steps = stepsFor(request);
	return steps[steps.indexOf(step) + 1];
}

export function stepBefore(step: Step, request: EstimateRequest): Step | undefined {
	const steps = stepsFor(request);
	return steps[steps.indexOf(step) - 1];
}

export function errorsForStep(step: Step, request: EstimateRequest): EstimateErrors {
	const { errors } = validateEstimateRequest(request);
	const stepErrors: EstimateErrors = {};
	for (const field of REQUIRED_ON_STEP[step]) {
		if (errors[field]) stepErrors[field] = errors[field];
	}
	return stepErrors;
}

/** Chooses a service, dropping an insurance answer the new service never asks for. */
export function withService(request: EstimateRequest, service: string): EstimateRequest {
	const insurance = asksAboutInsurance(service) ? request.insurance : '';
	return { ...request, service, insurance };
}

/** A roof leaking now is better served by a phone call than a form. */
export function isUrgent({ timing }: EstimateRequest): boolean {
	return timing === 'leaking-now';
}
