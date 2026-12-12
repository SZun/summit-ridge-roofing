<script lang="ts">
	import { Button, Card } from 'm3-svelte';
	import stormPhoto from '#lib/assets/photos/storm-damage.jpg?enhanced';
	import { sectionIds, services, stormCallout } from '#lib/content.ts';
	import IconBadge from './IconBadge.svelte';
	import Section from './Section.svelte';
</script>

<Section
	id={sectionIds.services}
	title="What we do"
	lead="Residential roofing from the first inspection to the final nail, done by our own crew."
>
	<ul class="services__grid">
		{#each services as service (service.title)}
			<li class="services__item">
				<Card variant="filled">
					<div class="services__card">
						<IconBadge icon={service.icon} />
						<h3 class="services__title">{service.title}</h3>
						<p class="services__text">{service.description}</p>
					</div>
				</Card>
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
			<Button variant="filled" size="m" href="#{sectionIds.estimate}">
				Book a free inspection
			</Button>
		</div>
	</aside>
</Section>

<style lang="scss">
	.services__grid {
		--m3-card-shape: var(--m3-shape-large-increased);

		display: grid;
		gap: $gutter;
		margin: 0;
		padding: 0;
		list-style: none;

		@include respond-to(sm) {
			grid-template-columns: repeat(2, 1fr);
		}

		@include respond-to(lg) {
			grid-template-columns: repeat(4, 1fr);
		}
	}

	.services__item {
		display: grid;
	}

	.services__card {
		display: flex;
		flex-direction: column;
		gap: $space-4;
		height: 100%;
		padding: $space-2;
	}

	.services__title {
		@include type(title-large);

		margin: $space-2 0 0;
		color: var(--m3c-on-surface);
	}

	.services__text {
		@include type(body-large);

		margin: 0;
		color: var(--m3c-on-surface-variant);
	}

	.storm-callout {
		/* Pair the filled button with this container: its text color as the button, its fill as the label. */
		--m3c-primary: var(--m3c-on-tertiary-container-subtle);
		--m3c-on-primary: var(--m3c-tertiary-container-subtle);

		display: grid;
		margin-block-start: $section-gap;
		overflow: hidden;
		border-radius: $shape-extra-large-increased;
		background-color: var(--m3c-tertiary-container-subtle);
		color: var(--m3c-on-tertiary-container-subtle);

		@include respond-to(md) {
			grid-template-columns: 2fr 3fr;
		}
	}

	.storm-callout__photo {
		width: 100%;
		height: 100%;
		max-height: 240px;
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
		padding: $card-padding;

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
