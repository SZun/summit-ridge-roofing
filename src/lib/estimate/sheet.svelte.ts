/**
 * Whether the step-by-step estimate sheet can open. False until the page is interactive, so without
 * JavaScript phones keep the inline form.
 */
export const estimateSheet = $state({ isAvailable: false });
