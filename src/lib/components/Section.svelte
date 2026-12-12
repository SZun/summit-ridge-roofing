<script lang="ts">
	import type { Snippet } from 'svelte';

	type Tone = 'surface' | 'low' | 'container';

	let {
		id,
		title,
		lead,
		tone = 'surface',
		headingLevel = 2,
		children
	}: {
		id: string;
		title: string;
		lead?: string;
		tone?: Tone;
		/** 1 when the section heads a page of its own. */
		headingLevel?: 1 | 2;
		children: Snippet;
	} = $props();

	const headingId = $derived(`${id}-heading`);
</script>

<section {id} class="section section--{tone}" aria-labelledby={headingId}>
	<div class="section__inner">
		<header class="section__header">
			<svelte:element this={`h${headingLevel}`} id={headingId} class="section__title">
				{title}
			</svelte:element>
			{#if lead}
				<p class="section__lead">{lead}</p>
			{/if}
		</header>
		{@render children()}
	</div>
</section>

<style lang="scss">
	/* Phones: every section is a group on one canvas. Wide windows: full-width bands in alternating tones. */
	.section {
		padding-block: $section-padding-compact;
		scroll-margin-top: $app-bar-height;

		@include respond-to(md) {
			padding-block: $section-padding;
		}
	}

	.section--low {
		@include respond-to(md) {
			background-color: var(--m3c-surface-container-low);
		}
	}

	.section--container {
		@include respond-to(md) {
			background-color: var(--m3c-surface-container);
		}
	}

	.section__inner {
		@include content-column;
	}

	// Headings center over the content on wide windows; running text below stays left-aligned.
	.section__header {
		margin-block-end: $space-4;

		@include respond-to(md) {
			margin-block-end: $section-gap;
			text-align: center;
		}
	}

	.section__title {
		@include type(headline-small);

		margin: 0;
		color: var(--m3c-on-surface);

		@include respond-to(md) {
			@include type(headline-large);
		}
	}

	.section__lead {
		@include type(body-large);
		@include readable-measure;

		margin: $space-1 0 0;
		color: var(--m3c-on-surface-variant);

		@include respond-to(md) {
			@include type(lead);

			margin: $space-4 auto 0;
		}
	}
</style>
