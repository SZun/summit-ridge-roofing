<script lang="ts">
	import iconStar from '@ktibow/iconset-material-symbols/star-rounded';
	import { Icon } from 'm3-svelte';
	import { reviewsSection, sectionIds } from '#lib/content.ts';
	import Section from './Section.svelte';

	const MAX_RATING = 5;
	const monthFormat = new Intl.DateTimeFormat('en-US', {
		month: 'long',
		year: 'numeric',
		timeZone: 'UTC'
	});

	const formatMonth = (month: string) => monthFormat.format(new Date(`${month}-01T00:00:00Z`));
	const starsUpTo = (count: number) => Array.from({ length: count }, (_, index) => index + 1);
</script>

<Section id={sectionIds.reviews} title={reviewsSection.title} lead={reviewsSection.lead} tone="low">
	<!-- On phones the list scrolls sideways, so keyboard users need to be able to focus it. -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<ul class="reviews" aria-label="Customer reviews" tabindex="0">
		{#each reviewsSection.reviews as review (review.name)}
			<li class="reviews__item">
				<span class="reviews__stars" role="img" aria-label="{review.rating} out of 5 stars">
					{#each starsUpTo(MAX_RATING) as star (star)}
						<span class="reviews__star" class:reviews__star--empty={star > review.rating}>
							<Icon icon={iconStar} size={20} />
						</span>
					{/each}
				</span>
				<blockquote class="reviews__text">{review.text}</blockquote>
				<p class="reviews__author">
					<span class="reviews__name">{review.name}</span>
					<span class="reviews__detail">
						{review.town}, <time datetime={review.month}>{formatMonth(review.month)}</time>
					</span>
					<span class="reviews__detail">{review.job}</span>
				</p>
			</li>
		{/each}
	</ul>
	<p class="reviews__note">{reviewsSection.exampleNote}</p>
</Section>

<style lang="scss">
	/* Phones: a swipeable row of cards, the next one peeking in. Wide windows: a grid. */
	.reviews {
		display: grid;
		grid-auto-columns: 85%;
		grid-auto-flow: column;
		gap: $space-4;
		margin: 0 calc(-1 * $margin-compact);
		padding: 0 $margin-compact;
		overflow-x: auto;
		list-style: none;
		overscroll-behavior-x: contain;
		scroll-padding-inline: $margin-compact;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;

		@include respond-to(sm) {
			grid-auto-columns: 45%;
			margin-inline: calc(-1 * $margin-wide);
			padding-inline: $margin-wide;
			scroll-padding-inline: $margin-wide;
		}

		@include respond-to(md) {
			grid-template-columns: repeat(2, 1fr);
			grid-auto-flow: row;
			gap: $gutter;
			margin: 0;
			padding: 0;
			overflow: visible;
			scroll-snap-type: none;
		}

		@include respond-to(lg) {
			grid-template-columns: repeat(4, 1fr);
		}
	}

	.reviews__item {
		@include card;

		display: flex;
		flex-direction: column;
		gap: $space-4;
		padding: $space-4;
		scroll-snap-align: start;

		@include respond-to(md) {
			padding: $card-padding;
			background-color: var(--m3c-surface-container-lowest);
		}
	}

	.reviews__stars {
		display: flex;
		color: var(--app-cta);
	}

	.reviews__star {
		display: grid;
	}

	.reviews__star--empty {
		color: var(--m3c-outline-variant);
	}

	.reviews__text {
		@include type(body-large);

		flex: 1;
		margin: 0;
		color: var(--m3c-on-surface);
	}

	.reviews__author {
		display: grid;
		margin: 0;
	}

	.reviews__name {
		@include type(title-medium-emphasized);

		color: var(--m3c-on-surface);
	}

	.reviews__detail {
		@include type(body-medium);

		color: var(--m3c-on-surface-variant);
	}

	.reviews__note {
		@include type(body-small);

		margin: $space-4 0 0;
		color: var(--m3c-on-surface-variant);

		@include respond-to(md) {
			text-align: center;
		}
	}
</style>
