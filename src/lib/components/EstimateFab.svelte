<script lang="ts">
	import iconRequestQuote from '@ktibow/iconset-material-symbols/request-quote-outline-rounded';
	import { Icon } from 'm3-svelte';
	import { sectionIds } from '#lib/content.ts';

	let { hidden }: { hidden: boolean } = $props();
</script>

<!--
	An extended FAB, built from M3 tokens because m3-svelte's FAB is a <button> and this one navigates.
	Shown on compact windows only.
-->
{#if !hidden}
	<a class="estimate-fab m3-layer" href="#{sectionIds.estimate}">
		<Icon icon={iconRequestQuote} size={24} />
		<span>Free estimate</span>
	</a>
{/if}

<style lang="scss">
	.estimate-fab {
		@include type(label-large);

		position: fixed;
		right: $space-4;
		bottom: $space-4;
		z-index: 5;
		display: inline-flex;
		gap: $space-3;
		align-items: center;
		height: 56px;
		padding-inline: $space-4 $space-6;
		border-radius: var(--m3-shape-large);
		background-color: var(--app-cta);
		color: var(--app-on-cta);
		text-decoration: none;
		box-shadow: var(--m3-elevation-3);
		animation: fab-enter 300ms var(--m3-timing-function-emphasized-decel) both;

		@include respond-to(md) {
			display: none;
		}

		@media (prefers-reduced-motion: reduce) {
			animation: none;
		}
	}

	@keyframes fab-enter {
		from {
			opacity: 0;
			transform: scale(0.8);
		}
	}
</style>
