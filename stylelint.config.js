// BEM: block, block__element, block--modifier, block__element--modifier (kebab-case parts).
const BEM_CLASS_PATTERN =
	/^[a-z][a-z0-9]*(-[a-z0-9]+)*(__[a-z0-9]+(-[a-z0-9]+)*)?(--[a-z0-9]+(-[a-z0-9]+)*)?$/;

/** @type {import('stylelint').Config} */
export default {
	extends: ['stylelint-config-standard-scss', 'stylelint-config-html/svelte'],
	ignoreFiles: ['build/**', '.svelte-kit/**', 'src/styles/m3-theme.css', 'coverage/**'],
	rules: {
		'selector-class-pattern': [
			BEM_CLASS_PATTERN,
			{
				message: (/** @type {string} */ selector) =>
					`Expected "${selector}" to be a BEM class (block__element--modifier)`
			}
		],
		// m3-svelte uses native CSS mixins and functions (@apply --m3-*, @function --m3-density).
		'at-rule-no-unknown': null,
		'scss/dollar-variable-empty-line-before': null,
		'scss/at-rule-no-unknown': [true, { ignoreAtRules: ['apply', 'function'] }],
		'at-rule-descriptor-no-unknown': null,
		'declaration-property-value-no-unknown': null,
		// Svelte's :global() escape hatch is reserved for rare, documented cases.
		'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global'] }]
	},
	overrides: [
		{
			// Components set type only through `@include type(<role>)` (src/styles/_tokens.scss $type-roles).
			files: ['src/lib/components/**/*.svelte', 'src/routes/**/*.svelte'],
			rules: {
				'property-disallowed-list': [
					[
						'font',
						'font-family',
						'font-size',
						'font-weight',
						'font-stretch',
						'font-variation-settings',
						'line-height',
						'letter-spacing'
					],
					{
						message: (/** @type {string} */ property) =>
							`Set "${property}" with @include type(<role>), not directly.`
					}
				],
				// Spacing comes from the scale in src/styles/_tokens.scss ($space-*, $section-padding, …).
				'declaration-property-value-disallowed-list': [
					{ '/^(padding|margin|gap|row-gap|column-gap|inset)/': ['/\\d(px|rem|em)\\b/'] },
					{
						message: (/** @type {string} */ property) =>
							`Use a spacing token for "${property}", not a raw length.`
					}
				],
				'at-rule-disallowed-list': [
					['apply'],
					{ message: () => 'Use @include type(<role>) instead of @apply --m3-*.' }
				]
			}
		}
	]
};
