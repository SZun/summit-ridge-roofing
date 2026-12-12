export const serviceOptions = [
	{ value: 'replacement', text: 'Roof replacement' },
	{ value: 'repair', text: 'Repair' },
	{ value: 'storm-damage', text: 'Storm or hail damage' },
	{ value: 'inspection', text: 'Inspection' },
	{ value: 'not-sure', text: 'Not sure yet' }
] as const;

export type ServiceValue = (typeof serviceOptions)[number]['value'];

export const insuranceOptions = [
	{ value: 'yes', text: 'Yes, I have or will file a claim' },
	{ value: 'no', text: 'No, I am paying myself' },
	{ value: 'not-sure', text: 'Not sure yet' }
] as const;

export const timingOptions = [
	{ value: 'leaking-now', text: 'It is leaking now' },
	{ value: 'this-month', text: 'Within a month' },
	{ value: 'planning', text: 'Just planning ahead' }
] as const;

export interface Option {
	value: string;
	text: string;
}

export interface EstimateRequest {
	name: string;
	phone: string;
	email: string;
	zip: string;
	/** A ServiceValue once chosen; '' until then. */
	service: string;
	message: string;
	/** Asked only in the step-by-step sheet; '' when not answered. */
	insurance: string;
	timing: string;
	/** Honeypot: hidden from people, so only bots fill it in. */
	website: string;
}

export type EstimateField = Exclude<keyof EstimateRequest, 'website'>;

export function emptyEstimateRequest(): EstimateRequest {
	return {
		name: '',
		phone: '',
		email: '',
		zip: '',
		service: '',
		message: '',
		insurance: '',
		timing: '',
		website: ''
	};
}

/** The readable text for an option value; the raw value if it is not one of the options. */
export function optionLabel(options: readonly Option[], value: string): string {
	return options.find((option) => option.value === value)?.text ?? value;
}

export function serviceLabel(value: string): string {
	return optionLabel(serviceOptions, value);
}
