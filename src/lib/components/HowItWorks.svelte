<script lang="ts">
	import { processSection, sectionIds } from '#lib/content.ts';
	import Section from './Section.svelte';

	let { tone = 'surface' }: { tone?: 'surface' | 'low' } = $props();
</script>

<Section id={sectionIds.process} title={processSection.title} lead={processSection.lead} {tone}>
	<ol class="steps">
		{#each processSection.steps as step (step.title)}
			<li class="steps__item">
				<span class="steps__number" aria-hidden="true"></span>
				<h3 class="steps__title">{step.title}</h3>
				<p class="steps__text">{step.description}</p>
			</li>
		{/each}
	</ol>
</Section>

<style lang="scss">
	$number-size: 40px;

	/* Phones: a vertical timeline in one card. Wide windows: four columns joined by a line. */
	.steps {
		margin: 0;
		list-style: none;
		counter-reset: step;

		@include below(md) {
			@include card;

			padding: $space-4;
		}

		@include respond-to(md) {
			display: grid;
			grid-template-columns: repeat(4, 1fr);
			gap: $gutter;
			padding: 0;
		}
	}

	.steps__item {
		position: relative;
		display: grid;
		grid-template-columns: $number-size 1fr;
		gap: 0 $space-4;

		@include below(md) {
			padding-block-end: $space-6;

			&:last-child {
				padding-block-end: 0;
			}
		}

		@include respond-to(md) {
			grid-template-columns: 1fr;
			gap: $space-2;
			align-content: start;
		}

		/* The line that joins a step to the next one. */
		&:not(:last-child)::before {
			position: absolute;
			background-color: var(--m3c-outline-variant);
			content: '';

			@include below(md) {
				top: $number-size;
				bottom: 0;
				left: calc($number-size / 2 - 1px);
				width: 2px;
			}

			@include respond-to(md) {
				top: calc($number-size / 2 - 1px);
				right: calc(-1 * $gutter);
				left: $number-size;
				height: 2px;
			}
		}
	}

	.steps__number {
		@include type(title-medium-emphasized);

		display: grid;
		grid-row: span 2;
		place-items: center;
		width: $number-size;
		height: $number-size;
		border-radius: var(--m3-shape-full);
		background-color: var(--m3c-primary-container);
		color: var(--m3c-primary-fixed);

		/* Drawn by CSS: the list already numbers its items, so a number in the markup would be read twice. */
		&::before {
			content: counter(step);
			counter-increment: step;
		}

		@include respond-to(md) {
			grid-row: auto;
			margin-block-end: $space-2;
		}
	}

	.steps__title {
		@include type(title-medium-emphasized);

		align-self: center;
		margin: 0;
		color: var(--m3c-on-surface);

		@include respond-to(md) {
			@include type(title-large);
		}
	}

	.steps__text {
		@include type(body-medium);

		margin: 0;
		color: var(--m3c-on-surface-variant);

		@include respond-to(md) {
			@include type(body-large);
		}
	}
</style>
