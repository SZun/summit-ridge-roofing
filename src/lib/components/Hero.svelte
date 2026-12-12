<script lang="ts">
	import iconCall from '@ktibow/iconset-material-symbols/call-outline-rounded';
	import iconCheck from '@ktibow/iconset-material-symbols/check-rounded';
	import { Button, Icon } from 'm3-svelte';
	import heroPhoto from '#lib/assets/photos/hero-house.jpg?enhanced';
	import { hero, sectionIds } from '#lib/content.ts';
	import { site } from '#lib/site.ts';
</script>

<section class="hero" aria-labelledby="hero-title">
	<div class="hero__inner">
		<div class="hero__copy">
			<h1 id="hero-title" class="hero__title">{hero.title}</h1>
			<p class="hero__lead">{hero.lead}</p>

			<div id="hero-actions" class="hero__actions">
				<Button variant="filled" size="m" href="#{sectionIds.estimate}">Get a free estimate</Button>
				<Button variant="tonal" size="m" iconType="left" href="tel:{site.phone.e164}">
					<Icon icon={iconCall} />Call {site.phone.display}
				</Button>
			</div>

			<ul class="hero__highlights">
				{#each hero.highlights as highlight (highlight)}
					<li class="hero__highlight"><Icon icon={iconCheck} size={18} />{highlight}</li>
				{/each}
			</ul>
		</div>

		<div class="hero__media">
			<enhanced:img
				class="hero__photo"
				src={heroPhoto}
				alt="Two-story gray house with a new dark asphalt shingle roof"
				sizes="(min-width: 1200px) 560px, (min-width: 840px) 45vw, 100vw"
				fetchpriority="high"
			/>
		</div>
	</div>
</section>

<style lang="scss">
	.hero {
		padding-block: $section-padding;
		background-color: var(--m3c-primary-container);
		color: var(--m3c-primary-fixed);
	}

	.hero__inner {
		@include content-column;

		display: grid;
		gap: $section-gap;
		align-items: center;

		@include respond-to(md) {
			grid-template-columns: 7fr 5fr;
		}
	}

	.hero__title {
		@include type(display-large);

		max-width: 13ch;
		margin: 0;
	}

	.hero__lead {
		@include type(lead);
		@include readable-measure;

		max-width: 52ch;
		margin: $space-8 0 0;
	}

	.hero__actions {
		@include cta-colors;

		/* On the navy band the tonal Call button uses the light brand blue, which stands out in light and dark. */
		--m3c-secondary-container: var(--m3c-primary-fixed);
		--m3c-on-secondary-container: var(--m3c-on-primary-fixed);

		/* Full-width, stacked actions on compact windows; side by side from `sm`. */
		display: grid;
		gap: $space-2 $space-4;
		margin-block-start: $space-8;

		@include respond-to(sm) {
			display: flex;
			flex-wrap: wrap;
		}
	}

	.hero__highlights {
		display: flex;
		flex-wrap: wrap;
		gap: $space-2 $space-8;
		margin: $space-8 0 0;
		padding: 0;
		list-style: none;
	}

	.hero__highlight {
		@include type(label-large);

		display: inline-flex;
		gap: $space-1;
		align-items: center;
	}

	.hero__media {
		position: relative;
		margin-block-end: $space-8;

		@include respond-to(md) {
			margin-block-end: 0;
		}
	}

	.hero__photo {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: $shape-extra-extra-large;
		animation: hero-photo-enter 500ms var(--m3-timing-function-emphasized-decel) both;

		@include respond-to(md) {
			aspect-ratio: 4 / 5;
		}

		@media (prefers-reduced-motion: reduce) {
			animation: none;
		}
	}

	@keyframes hero-photo-enter {
		from {
			opacity: 0;
			transform: scale(0.96);
		}
	}
</style>
