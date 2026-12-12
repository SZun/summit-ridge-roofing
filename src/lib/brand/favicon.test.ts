import { readFileSync } from 'node:fs';
import iconRoofing from '@ktibow/iconset-material-symbols/roofing-rounded';
import { describe, expect, it } from 'vitest';

const pathData = (svg: string) => svg.match(/\sd="([^"]+)"/)?.[1];
const favicon = readFileSync(new URL('../assets/favicon.svg', import.meta.url), 'utf8');

describe('favicon', () => {
	it('draws the same roof glyph as the app bar logo', () => {
		expect(pathData(iconRoofing.body)).toBeDefined();
		expect(pathData(favicon)).toBe(pathData(iconRoofing.body));
	});

	it('has an accessible title naming the company', () => {
		expect(favicon).toContain('<title>Summit Ridge Roofing</title>');
	});
});
