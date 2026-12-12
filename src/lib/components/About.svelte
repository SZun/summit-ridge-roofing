<script lang="ts">
	import { Icon } from 'm3-svelte';
	import { about, sectionIds } from '#lib/content.ts';
	import Section from './Section.svelte';

	let { headingLevel = 2 }: { headingLevel?: 1 | 2 } = $props();
</script>

<Section id={sectionIds.about} {headingLevel} title={about.title} tone="low">
	<div class="about__layout">
		<div class="about__story">
			{#each about.paragraphs as paragraph (paragraph)}
				<p class="about__paragraph">{paragraph}</p>
			{/each}
		</div>

		<div class="about__commitments">
			<h3 id="commitments-title" class="about__commitments-title">{about.commitmentsTitle}</h3>
			<ul class="about__list" aria-labelledby="commitments-title">
				{#each about.commitments as commitment (commitment.title)}
					<li class="about__item">
						<span class="about__icon"><Icon icon={about.icon} size={24} /></span>
						<span class="about__item-text">
							<strong class="about__item-title">{commitment.title}</strong>
							<span class="about__item-description">{commitment.description}</span>
						</span>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</Section>

<style lang="scss">
	.about__layout {
		display: grid;
		gap: $space-4;

		@include respond-to(md) {
			gap: $section-gap;
		}

		@include respond-to(md) {
			grid-template-columns: 1fr 1fr;
		}
	}

	.about__paragraph {
		@include type(body-large);
		@include readable-measure;

		margin: 0 0 $space-4;
		color: var(--m3c-on-surface);

		@include respond-to(md) {
			@include type(lead);
		}
	}

	.about__commitments {
		@include card;

		padding: $space-2;

		@include respond-to(sm) {
			padding: $space-4;
		}

		@include respond-to(md) {
			border-radius: $shape-extra-large-increased;
			background-color: var(--m3c-surface-container-lowest);
		}
	}

	.about__commitments-title {
		@include type(title-large);

		margin: $space-2 $space-4 $space-4;
	}

	.about__list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.about__item {
		display: flex;
		gap: $space-4;
		align-items: flex-start;
		padding: $space-4;

		& + & {
			border-top: 1px solid var(--m3c-outline-variant);
		}
	}

	.about__icon {
		display: grid;
		color: var(--m3c-primary);
	}

	.about__item-text {
		display: grid;
		gap: $space-1;
	}

	.about__item-title {
		@include type(title-medium-emphasized);

		color: var(--m3c-on-surface);
	}

	.about__item-description {
		@include type(body-large);

		color: var(--m3c-on-surface-variant);
	}
</style>
