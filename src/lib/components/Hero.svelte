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
				<span class="hero__call">
					<Button variant="tonal" size="m" iconType="left" href="tel:{site.phone.e164}">
						<Icon icon={iconCall} />Call {site.phone.display}
					</Button>
				</span>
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
	/* Phones: a card on the canvas, the photo fading into the brand color behind the headline.
	   Wide windows: a full-width band with the copy beside the photo. */
	.hero {
		padding: $space-2 $margin-compact $section-padding-compact;

		@include respond-to(md) {
			padding: $section-padding 0;
			background-color: var(--m3c-primary-container);
			color: var(--m3c-primary-fixed);
		}
	}

	.hero__inner {
		display: grid;

		@include below(md) {
			overflow: hidden;
			border-radius: var(--m3-shape-extra-large);
			background-color: var(--m3c-primary-container);
			color: var(--m3c-primary-fixed);
		}

		@include respond-to(md) {
			@include content-column;

			grid-template-columns: 7fr 5fr;
			gap: $section-gap;
			align-items: center;
		}
	}

	.hero__copy {
		display: grid;

		@include below(md) {
			/* Sits over the faded foot of the photo. */
			position: relative;
			z-index: 1;
			margin-block-start: calc(-1 * $space-12);
			padding: 0 $space-4 $space-4;
		}
	}

	.hero__title {
		@include type(headline-large);

		margin: 0;

		@include respond-to(md) {
			@include type(display-large);

			max-width: 13ch;
		}
	}

	.hero__lead {
		@include type(body-large);

		margin: $space-2 0 0;

		@include respond-to(md) {
			@include type(lead);

			max-width: 52ch;
			margin-block-start: $space-8;
		}
	}

	.hero__actions {
		@include cta-colors;

		/* On the navy band the tonal Call button uses the light brand blue, which stands out in light and dark. */
		--m3c-secondary-container: var(--m3c-primary-fixed);
		--m3c-on-secondary-container: var(--m3c-on-primary-fixed);

		display: grid;
		gap: $space-2 $space-4;
		margin-block-start: $space-4;

		@include respond-to(md) {
			display: flex;
			flex-wrap: wrap;
			margin-block-start: $space-8;
		}
	}

	/* The phone shell already has a call button in the top bar and the action bar. */
	.hero__call {
		display: none;

		@include respond-to(md) {
			display: contents;
		}
	}

	.hero__highlights {
		display: flex;
		flex-wrap: wrap;
		gap: $space-2;
		margin: $space-4 0 0;
		padding: 0;
		list-style: none;

		@include below(md) {
			/* Trust chips read before the button on phones. */
			order: -1;
		}

		@include respond-to(md) {
			gap: $space-2 $space-8;
			margin-block-start: $space-8;
		}
	}

	.hero__title,
	.hero__lead {
		@include below(md) {
			order: -2;
		}
	}

	.hero__highlight {
		@include type(label-large);

		display: inline-flex;
		gap: $space-1;
		align-items: center;

		@include below(md) {
			padding: $space-1 $space-3 $space-1 $space-2;
			border-radius: var(--m3-shape-small);
			background-color: color-mix(in srgb, var(--m3c-primary-fixed) 16%, transparent);
		}
	}

	.hero__media {
		position: relative;

		@include below(md) {
			order: -1;

			&::after {
				position: absolute;
				inset: 0;
				background-image: linear-gradient(
					to bottom,
					transparent 20%,
					var(--m3c-primary-container) 80%
				);
				content: '';
			}
		}
	}

	.hero__photo {
		width: 100%;
		height: auto;
		aspect-ratio: 2 / 1;
		object-fit: cover;

		@include respond-to(md) {
			aspect-ratio: 4 / 5;
			border-radius: $shape-extra-extra-large;
			animation: hero-photo-enter 500ms var(--m3-timing-function-emphasized-decel) both;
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
