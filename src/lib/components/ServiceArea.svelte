<script lang="ts">
	import iconLocation from '@ktibow/iconset-material-symbols/location-on-outline-rounded';
	import { Icon } from 'm3-svelte';
	import { areaSection, sectionIds } from '#lib/content.ts';
	import Section from './Section.svelte';
</script>

<Section id={sectionIds.area} title={areaSection.title} lead={areaSection.lead}>
	<ul class="area">
		{#each areaSection.towns as town (town)}
			<li class="area__town"><Icon icon={iconLocation} size={18} />{town}</li>
		{/each}
	</ul>
	<p class="area__note">{areaSection.note}</p>
</Section>

<style lang="scss">
	.area {
		display: flex;
		flex-wrap: wrap;
		gap: $space-2;
		margin: 0;
		padding: 0;
		list-style: none;

		@include respond-to(md) {
			justify-content: center;
		}
	}

	.area__town {
		@include type(label-large);

		display: inline-flex;
		gap: $space-1;
		align-items: center;
		padding: $space-2 $space-4 $space-2 $space-3;
		border-radius: var(--m3-shape-small);
		background-color: var(--m3c-secondary-container);
		color: var(--m3c-on-secondary-container);
	}

	.area__note {
		@include type(body-medium);

		margin: $space-4 0 0;
		color: var(--m3c-on-surface-variant);

		@include respond-to(md) {
			text-align: center;
		}
	}
</style>
