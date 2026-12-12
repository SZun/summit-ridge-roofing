import { readFileSync } from 'node:fs';
import path from 'node:path';
import { compileString } from 'sass-embedded';
import { describe, expect, it } from 'vitest';

const stylesDirectory = import.meta.dirname;

/** Compiles `.probe { @include type(<role>) }` and returns its declarations as a map. */
function declarationsFor(role: string): Record<string, string> {
	const { css } = compileString(`@use 'index' as *;\n.probe { @include type(${role}); }`, {
		loadPaths: [stylesDirectory]
	});
	const body = css.slice(css.indexOf('{') + 1, css.lastIndexOf('}'));
	return Object.fromEntries(
		body
			.split(';')
			.map((declaration) => declaration.trim())
			.filter(Boolean)
			.map((declaration) => {
				const colon = declaration.indexOf(':');
				return [declaration.slice(0, colon).trim(), declaration.slice(colon + 1).trim()];
			})
	);
}

/** Reads one of m3-svelte's typescale mixins, e.g. `--m3-body-large`. */
function m3Mixin(name: string): Record<string, string> {
	const stylesPath = path.resolve('node_modules/m3-svelte/package/etc/styles.css');
	const source = readFileSync(stylesPath, 'utf8');
	const block = source.match(new RegExp(`@mixin ${name} \\{([^}]*)\\}`))?.[1] ?? '';
	return Object.fromEntries(
		[...block.matchAll(/^\s*([a-z-]+):\s*([^;]+);/gm)].map(([, property, value]) => [
			property,
			value.trim()
		])
	);
}

describe('type()', () => {
	it('refuses a role that is not in the type scale', () => {
		expect(() => declarationsFor('jumbo')).toThrow(/Unknown type role `jumbo`/);
	});

	it('sets the hero headline as expanded, heavy and fluid between 36px and 56px', () => {
		const hero = declarationsFor('display-large');

		expect(hero['font-size']).toBe('clamp(2.25rem, 1.7609rem + 2.1739vw, 3.5rem)');
		expect(hero['font-stretch']).toBe('125%');
		expect(hero['font-weight']).toBe('780');
		expect(hero['text-wrap']).toBe('balance');
	});

	it('keeps every brand heading smaller than the one above it at the largest size', () => {
		const maxRem = (role: string) =>
			Number.parseFloat(declarationsFor(role)['font-size'].match(/([\d.]+)rem\)$/)?.[1] ?? 'NaN');

		const sizes = ['display-large', 'headline-large', 'headline-small', 'title-large'].map(maxRem);

		expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
		expect(new Set(sizes).size).toBe(sizes.length);
	});

	it.each(['title-small', 'body-large', 'body-medium', 'body-small', 'label-large'])(
		'matches m3-svelte for the plain role %s, so our text agrees with Material components',
		(role) => {
			const ours = declarationsFor(role);
			const material = m3Mixin(`--m3-${role}`);

			expect(material['font-size']).toBeDefined();
			expect(ours['font-size']).toBe(material['font-size']);
			expect(ours['line-height']).toBe(material['line-height']);
			expect(ours['font-weight']).toBe(material['font-weight']);
			expect(ours['font-stretch']).toBe('100%');
		}
	);
});
