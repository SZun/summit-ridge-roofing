import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/svelte';
import { afterEach } from 'vitest';

// jsdom doesn't implement SVG SMIL animation; m3-svelte's LoadingIndicator calls beginElement().
if (!('beginElement' in SVGElement.prototype)) {
	Object.defineProperty(SVGElement.prototype, 'beginElement', { value: () => {} });
}

afterEach(() => {
	cleanup();
});
