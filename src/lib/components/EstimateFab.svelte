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
		@apply --m3-label-large;

		position: fixed;
		right: $space-md;
		bottom: $space-md;
		z-index: 5;
		display: inline-flex;
		gap: 12px;
		align-items: center;
		height: 56px;
		padding-inline: $space-md 1.25rem;
		border-radius: var(--m3-shape-large);
		background-color: var(--m3c-primary-container);
		color: var(--m3c-on-primary-container);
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
