// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		interface PageState {
			/** Set while the phone estimate sheet is open, so the Back button closes it. */
			estimateSheet?: boolean;
		}
		// interface Platform {}
	}
}

export {};
