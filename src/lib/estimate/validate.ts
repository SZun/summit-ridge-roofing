import { serviceOptions, type EstimateField, type EstimateRequest } from './fields';

export type EstimateErrors = Partial<Record<EstimateField, string>>;

export interface EstimateValidation {
	isValid: boolean;
	errors: EstimateErrors;
	isSpam?: boolean;
}

const US_PHONE = /^(\+?1)?\d{10}$/;
const ZIP_CODE = /^\d{5}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isPresent = (value: string) => value.trim().length > 0;
const isUsPhone = (value: string) => US_PHONE.test(value.replace(/[\s().-]/g, ''));
const isOfferedService = (value: string) => serviceOptions.some((option) => option.value === value);

interface Rule {
	field: EstimateField;
	message: string;
	isValid: (request: EstimateRequest) => boolean;
}

const rules: Rule[] = [
	{ field: 'name', message: 'Enter your name', isValid: ({ name }) => isPresent(name) },
	{
		field: 'phone',
		message: 'Enter your phone number, like 303-555-0142',
		isValid: ({ phone }) => isUsPhone(phone)
	},
	{
		field: 'email',
		message: 'Enter an email like name@example.com, or leave it blank',
		isValid: ({ email }) => !isPresent(email) || EMAIL.test(email.trim())
	},
	{
		field: 'zip',
		message: 'Enter a 5-digit ZIP code',
		isValid: ({ zip }) => ZIP_CODE.test(zip.trim())
	},
	{
		field: 'service',
		message: 'Choose the service you need',
		isValid: ({ service }) => isOfferedService(service)
	}
];

export function validateEstimateRequest(request: EstimateRequest): EstimateValidation {
	const errors: EstimateErrors = {};
	for (const rule of rules) {
		if (!rule.isValid(request)) errors[rule.field] = rule.message;
	}

	const isSpam = isPresent(request.website);
	const isValid = Object.keys(errors).length === 0 && !isSpam;
	return isSpam ? { isValid, errors, isSpam } : { isValid, errors };
}
