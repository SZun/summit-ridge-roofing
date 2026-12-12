import {
	insuranceOptions,
	optionLabel,
	serviceLabel,
	timingOptions,
	type EstimateRequest
} from './fields';

export type SubmitResult = { status: 'sent' } | { status: 'demo' } | { status: 'failed' };

export interface SubmitOptions {
	/** A form service URL (Formspree, Web3Forms, ...). Empty means demo mode. */
	endpoint: string;
	fetch: typeof fetch;
}

/** Sends an estimate request to the configured form service. Never throws. */
export async function submitEstimateRequest(
	request: EstimateRequest,
	{ endpoint, fetch }: SubmitOptions
): Promise<SubmitResult> {
	if (!endpoint) return { status: 'demo' };

	try {
		const response = await fetch(endpoint, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
			body: JSON.stringify(toPayload(request))
		});
		return response.ok ? { status: 'sent' } : { status: 'failed' };
	} catch {
		return { status: 'failed' };
	}
}

function toPayload(request: EstimateRequest) {
	const { name, phone, email, zip, service, insurance, timing, message } = request;
	return {
		name,
		phone,
		email,
		zip,
		service: serviceLabel(service),
		insurance: optionLabel(insuranceOptions, insurance),
		timing: optionLabel(timingOptions, timing),
		message
	};
}
