<script lang="ts">
	import metalRoof from '#lib/assets/photos/metal-roof.jpg?enhanced';
	import rooferShingles from '#lib/assets/photos/roofer-shingles.jpg?enhanced';
	import shinglesCloseup from '#lib/assets/photos/shingles-closeup.jpg?enhanced';
	import tearOff from '#lib/assets/photos/tear-off.jpg?enhanced';
	import { projectsSection, sectionIds } from '#lib/content.ts';
	import Section from './Section.svelte';

	const projects = [
		{
			photo: metalRoof,
			alt: 'Gray standing-seam metal roof with a dormer window over white siding',
			caption: 'Standing-seam metal roof',
			place: 'Evergreen'
		},
		{
			photo: rooferShingles,
			alt: 'Roofer carrying a bundle of shingles across a sloped roof',
			caption: 'Full replacement after hail',
			place: 'Arvada'
		},
		{
			photo: tearOff,
			alt: 'Roofer prying old shingles off a house roof during a tear-off',
			caption: 'Tear-off down to the deck',
			place: 'Lakewood'
		},
		{
			photo: shinglesCloseup,
			alt: 'Close-up of new brown architectural asphalt shingles',
			caption: 'Impact-rated architectural shingles',
			place: 'Boulder'
		}
	];
</script>

<Section id={sectionIds.projects} title={projectsSection.title} lead={projectsSection.lead}>
	<!-- On phones the list scrolls sideways, so keyboard users need to be able to focus it (axe:
	     scrollable-region-focusable). -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<ul class="gallery" aria-label="Project photos" tabindex="0">
		{#each projects as project, index (project.caption)}
			<li class="gallery__item" class:gallery__item--feature={index === 0}>
				<figure class="gallery__figure">
					<enhanced:img
						class="gallery__photo"
						src={project.photo}
						alt={project.alt}
						sizes={index === 0
							? '(min-width: 840px) 600px, 100vw'
							: '(min-width: 840px) 400px, 100vw'}
						loading="lazy"
					/>
					<figcaption class="gallery__caption">
						<span class="gallery__caption-title">{project.caption}</span>
						<span class="gallery__caption-place">{project.place}</span>
					</figcaption>
				</figure>
			</li>
		{/each}
	</ul>
</Section>

<style lang="scss">
	/* Compact windows: a swipeable row that runs to the screen edges, the next photo peeking in. */
	.gallery {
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
			grid-template-columns: repeat(2, 1fr);
			grid-auto-columns: auto;
			grid-auto-flow: row;
			gap: $gutter;
			margin: 0;
			padding: 0;
			overflow: visible;
			scroll-snap-type: none;
		}

		@include respond-to(md) {
			grid-template-rows: repeat(2, 18rem);
			grid-template-columns: 3fr 2fr 2fr;
		}
	}

	.gallery__item {
		scroll-snap-align: start;
	}

	.gallery__item--feature {
		@include respond-to(sm) {
			grid-column: 1 / -1;
		}

		@include respond-to(md) {
			grid-row: 1 / span 2;
			grid-column: 1;
		}
	}

	.gallery__item:last-child {
		@include respond-to(md) {
			grid-column: 2 / span 2;
		}
	}

	.gallery__figure {
		display: flex;
		flex-direction: column;
		gap: $space-2;
		height: 100%;
		margin: 0;

		/* enhanced:img wraps the img in a picture; let the img be the flex item. */
		> :global(picture) {
			display: contents;
		}
	}

	.gallery__photo {
		width: 100%;
		min-height: 0;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--m3-shape-large-increased);

		@include respond-to(md) {
			flex: 1 1 0;
			height: auto;
			aspect-ratio: auto;
		}
	}

	.gallery__caption {
		display: flex;
		flex-wrap: wrap;
		gap: $space-1 $space-2;
		align-items: baseline;
		justify-content: space-between;
		padding-inline: $space-1;
	}

	.gallery__caption-title {
		@include type(title-medium-emphasized);

		color: var(--m3c-on-surface);
	}

	.gallery__caption-place {
		@include type(body-medium);

		color: var(--m3c-on-surface-variant);
	}
</style>
