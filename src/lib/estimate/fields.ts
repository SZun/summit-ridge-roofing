export const serviceOptions = [
	{ value: 'replacement', text: 'Roof replacement' },
	{ value: 'repair', text: 'Repair' },
	{ value: 'storm-damage', text: 'Storm or hail damage' },
	{ value: 'inspection', text: 'Inspection' },
	{ value: 'not-sure', text: 'Not sure yet' }
] as const;

export type ServiceValue = (typeof serviceOptions)[number]['value'];

export interface EstimateRequest {
	name: string;
	phone: string;
	email: string;
	zip: string;
	/** A ServiceValue once chosen; '' until then. */
	service: string;
	message: string;
	/** Honeypot: hidden from people, so only bots fill it in. */
	website: string;
}

export type EstimateField = Exclude<keyof EstimateRequest, 'website'>;

export function emptyEstimateRequest(): EstimateRequest {
	return { name: '', phone: '', email: '', zip: '', service: '', message: '', website: '' };
}

export function serviceLabel(value: string): string {
	return serviceOptions.find((option) => option.value === value)?.text ?? value;
}
