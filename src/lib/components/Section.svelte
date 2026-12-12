<script lang="ts">
	import type { Snippet } from 'svelte';

	type Tone = 'surface' | 'low' | 'container';

	let {
		id,
		title,
		lead,
		tone = 'surface',
		children
	}: { id: string; title: string; lead?: string; tone?: Tone; children: Snippet } = $props();

	const headingId = $derived(`${id}-heading`);
</script>

<section {id} class="section section--{tone}" aria-labelledby={headingId}>
	<div class="section__inner">
		<header class="section__header">
			<h2 id={headingId} class="section__title">{title}</h2>
			{#if lead}
				<p class="section__lead">{lead}</p>
			{/if}
		</header>
		{@render children()}
	</div>
</section>

<style lang="scss">
	.section {
		padding-block: $section-padding;
		scroll-margin-top: $app-bar-height;
	}

	.section--surface {
		background-color: var(--m3c-surface);
	}

	.section--low {
		background-color: var(--m3c-surface-container-low);
	}

	.section--container {
		background-color: var(--m3c-surface-container);
	}

	.section__inner {
		@include content-column;
	}

	// Headings center over the content on wide windows; running text below stays left-aligned.
	.section__header {
		margin-block-end: $section-gap;

		@include respond-to(md) {
			text-align: center;
		}
	}

	.section__title {
		@include type(headline-large);

		margin: 0;
		color: var(--m3c-on-surface);
	}

	.section__lead {
		@include type(lead);
		@include readable-measure;

		margin: $space-4 0 0;
		color: var(--m3c-on-surface-variant);

		@include respond-to(md) {
			margin-inline: auto;
		}
	}
</style>
