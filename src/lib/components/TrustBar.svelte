<script lang="ts">
	import { Icon } from 'm3-svelte';
	import { trustSection } from '#lib/content.ts';
</script>

<div class="trust-bar">
	<ul class="trust-bar__list" aria-label={trustSection.label}>
		{#each trustSection.signals as signal (signal.title)}
			<li class="trust-bar__item">
				<span class="trust-bar__icon"><Icon icon={signal.icon} size={24} /></span>
				<strong class="trust-bar__title">{signal.title}</strong>
				<span class="trust-bar__detail">{signal.detail}</span>
			</li>
		{/each}
	</ul>
</div>

<style lang="scss">
	/* Phones: one card of rows on the canvas. Wide windows: a band of four columns under the hero. */
	.trust-bar {
		padding: 0 $margin-compact $section-padding-compact;

		@include respond-to(md) {
			padding: $space-8 0;
			background-color: var(--m3c-surface-container-low);
		}
	}

	.trust-bar__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: $space-4;
		margin: 0;
		padding: $space-4;
		list-style: none;

		@include below(md) {
			@include card;
		}

		@include respond-to(md) {
			@include content-column;

			grid-template-columns: repeat(4, minmax(0, 1fr));
			gap: $gutter;
		}
	}

	.trust-bar__item {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 0 $space-4;
		align-items: center;
	}

	.trust-bar__icon {
		display: grid;
		grid-row: span 2;
		place-items: center;
		width: 40px;
		height: 40px;
		border-radius: var(--m3-shape-full);
		background-color: var(--m3c-secondary-container);
		color: var(--m3c-on-secondary-container);
	}

	.trust-bar__title {
		@include type(title-medium-emphasized);

		color: var(--m3c-on-surface);
	}

	.trust-bar__detail {
		@include type(body-medium);

		color: var(--m3c-on-surface-variant);
	}
</style>
