const US_COUNTRY_CODE = '1';
const US_NATIONAL_NUMBER_LENGTH = 10;

/** Formats a US phone number as E.164 (+13035550142), the form tel: links expect. */
export function toE164(phoneNumber: string): string {
	const digits = phoneNumber.replace(/\D/g, '');
	const nationalNumber =
		digits.length === US_NATIONAL_NUMBER_LENGTH + 1 && digits.startsWith(US_COUNTRY_CODE)
			? digits.slice(1)
			: digits;

	if (nationalNumber.length !== US_NATIONAL_NUMBER_LENGTH) {
		throw new Error(`Expected a 10-digit US phone number, got "${phoneNumber}"`);
	}

	return `+${US_COUNTRY_CODE}${nationalNumber}`;
}

// Example business details for the fictional Summit Ridge Roofing. Forks replace these.
// 555-01xx numbers are reserved for fictional use.
const phoneDisplay = '303-555-0142';

export const site = {
	name: 'Summit Ridge Roofing',
	/** Shown under the home-screen icon, where there is room for about 12 characters. */
	shortName: 'Summit Ridge',
	foundedYear: 2009,
	phone: { display: phoneDisplay, e164: toE164(phoneDisplay) },
	email: 'estimates@summitridgeroofing.example',
	hours: 'Mon–Fri, 7am–6pm',
	serviceArea: 'Denver, Boulder, Fort Collins, Castle Rock and nearby towns',
	address: {
		street: '1420 Example Way',
		city: 'Golden',
		region: 'CO',
		postalCode: '80401'
	},
	license: 'Colorado roofing license RC-000000 (example)'
} as const;

export type Site = typeof site;
