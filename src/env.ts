import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_CONTACT_ENDPOINT: {
		public: true,
		// The site is prerendered, so the value is baked in at build time.
		static: true,
		schema: (value) => value?.trim() ?? '',
		description:
			'Form service URL that receives estimate requests as JSON (Formspree, Web3Forms, ...). Empty means demo mode.'
	}
});
