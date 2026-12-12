<script lang="ts">
	import iconExpand from '@ktibow/iconset-material-symbols/expand-more-rounded';
	import { Icon } from 'm3-svelte';
	import { faqSection, sectionIds } from '#lib/content.ts';
	import Section from './Section.svelte';

	let { tone = 'low' }: { tone?: 'surface' | 'low' } = $props();
</script>

<Section id={sectionIds.faq} title={faqSection.title} {tone}>
	<div class="faq">
		{#each faqSection.questions as item (item.question)}
			<details class="faq__item">
				<summary class="faq__question m3-layer">
					{item.question}
					<span class="faq__chevron"><Icon icon={iconExpand} size={24} /></span>
				</summary>
				<p class="faq__answer">{item.answer}</p>
			</details>
		{/each}
	</div>
</Section>

<style lang="scss">
	.faq {
		@include card;

		max-width: 48rem;
		margin-inline: auto;
		overflow: hidden;

		@include respond-to(md) {
			background-color: var(--m3c-surface-container-lowest);
		}
	}

	.faq__item + .faq__item {
		border-top: 1px solid var(--m3c-outline-variant);
	}

	.faq__question {
		@include type(title-medium-emphasized);

		position: relative;
		display: flex;
		gap: $space-4;
		align-items: center;
		justify-content: space-between;
		min-height: 56px;
		padding: $space-2 $space-4;
		color: var(--m3c-on-surface);
		list-style: none;
		cursor: pointer;

		&::-webkit-details-marker {
			display: none;
		}

		&:focus-visible {
			outline-offset: -2px;
		}

		@include respond-to(md) {
			padding-inline: $card-padding;
		}
	}

	.faq__chevron {
		display: grid;
		flex-shrink: 0;
		color: var(--m3c-on-surface-variant);
		transition: transform 200ms var(--m3-timing-function-emphasized-decel);

		@media (prefers-reduced-motion: reduce) {
			transition: none;
		}
	}

	.faq__item[open] .faq__chevron {
		transform: rotate(180deg);
	}

	.faq__answer {
		@include type(body-large);
		@include readable-measure;

		margin: 0;
		padding: 0 $space-4 $space-4;
		color: var(--m3c-on-surface-variant);

		@include respond-to(md) {
			padding-inline: $card-padding;
		}
	}
</style>
