<script lang="ts">
	import iconChevron from '@ktibow/iconset-material-symbols/chevron-right-rounded';
	import { Button, Icon } from 'm3-svelte';
	import { resolve } from '$app/paths';
	import stormPhoto from '#lib/assets/photos/storm-damage.jpg?enhanced';
	import { sectionIds, services, stormCallout } from '#lib/content.ts';
	import { estimateHref } from '#lib/navigation.ts';
	import IconBadge from './IconBadge.svelte';
	import Section from './Section.svelte';

	let { headingLevel = 2 }: { headingLevel?: 1 | 2 } = $props();
</script>

<Section
	id={sectionIds.services}
	{headingLevel}
	title="What we do"
	lead="Residential roofing from the first inspection to the final nail, done by our own crew."
>
	<ul class="services__grid">
		{#each services as service (service.title)}
			<li class="services__item">
				<a
					class="services__link m3-layer"
					href="{resolve('/')}#{sectionIds.estimate}"
					data-service={service.estimateService}
				>
					<span class="services__icon"><IconBadge icon={service.icon} size={56} /></span>
					<h3 class="services__title">{service.title}</h3>
					<p class="services__text">{service.description}</p>
					<span class="services__chevron"><Icon icon={iconChevron} size={24} /></span>
				</a>
			</li>
		{/each}
	</ul>

	<aside class="storm-callout" aria-labelledby="storm-callout-title">
		<enhanced:img
			class="storm-callout__photo"
			src={stormPhoto}
			alt="Dark asphalt shingles with several missing after a storm"
			sizes="(min-width: 840px) 400px, 100vw"
			loading="lazy"
		/>
		<div class="storm-callout__body">
			<h3 id="storm-callout-title" class="storm-callout__title">{stormCallout.title}</h3>
			<p class="storm-callout__text">{stormCallout.description}</p>
			<Button variant="filled" size="m" href={estimateHref()}>Book a free inspection</Button>
		</div>
	</aside>
</Section>

<style lang="scss">
	/* Compact windows: one card holding a list of rows, the icon beside the text.
	   From `sm`: a grid of cards with the icon on top. */
	.services__grid {
		margin: 0;
		padding: 0;
		list-style: none;

		@include below(sm) {
			@include card;

			overflow: hidden;
		}

		@include respond-to(sm) {
			display: grid;
			grid-template-columns: repeat(2, 1fr);
			gap: $gutter;
		}

		@include respond-to(lg) {
			grid-template-columns: repeat(4, 1fr);
		}
	}

	.services__item {
		display: grid;

		@include below(sm) {
			& + & {
				border-top: 1px solid var(--m3c-outline-variant);
			}
		}
	}

	/* Each service leads to an estimate for that service. */
	.services__link {
		position: relative;
		display: grid;
		grid-template-columns: auto 1fr auto;
		gap: $space-1 $space-4;
		align-items: start;
		padding: $space-4;
		color: inherit;
		text-decoration: none;

		@include respond-to(sm) {
			display: flex;
			flex-direction: column;
			gap: $space-4;
			padding: $space-6;
			border-radius: var(--m3-shape-large-increased);
			background-color: var(--m3c-surface-container-highest);
		}
	}

	.services__chevron {
		display: grid;
		grid-row: 1 / span 2;
		grid-column: 3;
		align-self: center;
		color: var(--m3c-on-surface-variant);

		@include respond-to(sm) {
			display: none;
		}
	}

	.services__icon {
		display: flex;
		grid-row: span 2;
	}

	.services__title {
		@include type(title-medium-emphasized);

		margin: 0;
		color: var(--m3c-on-surface);

		@include respond-to(sm) {
			@include type(title-large);

			margin-block-start: $space-2;
		}
	}

	.services__text {
		@include type(body-medium);

		margin: 0;
		color: var(--m3c-on-surface-variant);

		@include respond-to(sm) {
			@include type(body-large);
		}
	}

	.storm-callout {
		/* Pair the filled button with this container: its text color as the button, its fill as the label. */
		--m3c-primary: var(--m3c-on-tertiary-container-subtle);
		--m3c-on-primary: var(--m3c-tertiary-container-subtle);

		display: grid;
		margin-block-start: $space-8;
		overflow: hidden;
		border-radius: var(--m3-shape-extra-large);

		@include respond-to(md) {
			margin-block-start: $section-gap;
			border-radius: $shape-extra-large-increased;
		}

		background-color: var(--m3c-tertiary-container-subtle);
		color: var(--m3c-on-tertiary-container-subtle);

		@include respond-to(md) {
			grid-template-columns: 2fr 3fr;
		}
	}

	.storm-callout__photo {
		width: 100%;
		height: 100%;
		max-height: 160px;
		object-fit: cover;

		@include respond-to(md) {
			max-height: none;
		}
	}

	.storm-callout__body {
		display: flex;
		flex-direction: column;
		gap: $space-4;
		align-items: flex-start;
		padding: $space-4;

		@include respond-to(sm) {
			padding: $space-8;
		}

		@include respond-to(md) {
			justify-content: center;
		}
	}

	.storm-callout__title {
		@include type(headline-small);

		margin: 0;
	}

	.storm-callout__text {
		@include type(body-large);
		@include readable-measure;

		margin: 0 0 $space-2;
	}
</style>
