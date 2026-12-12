<script lang="ts">
	import { Icon } from 'm3-svelte';
	import { about, sectionIds } from '#lib/content.ts';
	import Section from './Section.svelte';
</script>

<Section id={sectionIds.about} title={about.title} tone="low">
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
		gap: 3rem;

		@include respond-to(md) {
			grid-template-columns: 1fr 1fr;
			gap: $gutter * 3;
		}
	}

	.about__paragraph {
		@include readable-text($type-lead);

		margin: 0 0 $space-md;
		color: var(--m3c-on-surface);
	}

	.about__commitments {
		padding: $space-sm;
		border-radius: $shape-extra-large-increased;
		background-color: var(--m3c-surface-container-lowest);

		@include respond-to(sm) {
			padding: $space-md;
		}
	}

	.about__commitments-title {
		@apply --m3-title-large;

		margin: $space-sm $space-md $space-md;
		font-weight: $font-weight-strong;
	}

	.about__list {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.about__item {
		display: flex;
		gap: $space-md;
		align-items: flex-start;
		padding: $space-md;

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
		gap: $space-xs;
	}

	.about__item-title {
		@apply --m3-title-medium;

		font-weight: $font-weight-strong;
		color: var(--m3c-on-surface);
	}

	.about__item-description {
		@apply --m3-body-medium;

		color: var(--m3c-on-surface-variant);
	}
</style>
