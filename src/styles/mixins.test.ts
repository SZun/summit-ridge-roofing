import { compileString } from 'sass-embedded';
import { describe, expect, it } from 'vitest';

const compile = (scss: string) =>
	compileString(`@use 'index' as *;\n${scss}`, { loadPaths: [import.meta.dirname] }).css;

describe('below()', () => {
	it('applies styles only under a breakpoint, never overlapping respond-to()', () => {
		const css = compile('.probe { @include below(md) { color: red; } }');

		expect(css).toContain('@media (width < 840px)');
	});

	it('refuses a breakpoint that is not defined', () => {
		expect(() => compile('.probe { @include below(huge) { color: red; } }')).toThrow(
			/Unknown breakpoint/
		);
	});
});
