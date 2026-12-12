import prettier from 'eslint-config-prettier';
import path from 'node:path';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

const gitignorePath = path.resolve(import.meta.dirname, '.gitignore');

export default defineConfig(
	includeIgnoreFile(gitignorePath),
	js.configs.recommended,
	ts.configs.recommendedTypeChecked,
	svelte.configs.recommended,
	prettier,
	svelte.configs.prettier,
	{
		languageOptions: {
			parserOptions: { projectService: true },
			globals: { ...globals.browser, ...globals.node }
		},
		rules: {
			// typescript-eslint strongly recommend that you do not use the no-undef lint rule on TypeScript projects.
			// see: https://typescript-eslint.io/troubleshooting/faqs/eslint/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors
			'no-undef': 'off'
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parserOptions: {
				projectService: true,
				extraFileExtensions: ['.svelte'],
				parser: ts.parser
			}
		}
	},
	{
		// Clean Code guard rails (see CONTRIBUTING.md).
		rules: {
			complexity: ['error', 8],
			'max-depth': ['error', 3],
			'max-params': ['error', 3],
			'max-lines-per-function': ['warn', { max: 40, skipBlankLines: true, skipComments: true }],
			'no-nested-ternary': 'error',
			eqeqeq: ['error', 'always'],
			'no-console': ['warn', { allow: ['error'] }],
			'@typescript-eslint/no-explicit-any': 'error'
		}
	},
	{
		// Tests read best as one describe block with many cases; scripts are CLI entry points.
		files: ['**/*.test.ts', 'e2e/**/*.ts', 'scripts/**/*.js'],
		rules: { 'max-lines-per-function': 'off', 'no-console': 'off' }
	},
	{
		ignores: ['coverage/**']
	}
);
