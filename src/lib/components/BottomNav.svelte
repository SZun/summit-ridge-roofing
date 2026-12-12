<script lang="ts">
	import iconRequestQuote from '@ktibow/iconset-material-symbols/request-quote-outline-rounded';
	import { Button, Icon } from 'm3-svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { estimateHref, sitePages } from '#lib/navigation.ts';
</script>

<!--
	The phone's navigation: one tab per page, and a floating button for the one thing most visitors come
	to do. Wide windows use the links in the top bar instead.
-->
<div class="bottom-nav">
	<span class="bottom-nav__estimate">
		<Button variant="filled" size="m" iconType="left" href={estimateHref()}>
			<Icon icon={iconRequestQuote} />Free estimate
		</Button>
	</span>

	<nav class="bottom-nav__bar" aria-label="Pages">
		{#each sitePages as link (link.path)}
			<a
				class="bottom-nav__tab"
				href={resolve(link.path)}
				aria-current={page.route.id === link.path ? 'page' : undefined}
			>
				<span class="bottom-nav__icon m3-layer"><Icon icon={link.icon} size={24} /></span>
				{link.label}
			</a>
		{/each}
	</nav>
</div>

<style lang="scss">
	.bottom-nav {
		position: fixed;
		right: 0;
		bottom: 0;
		left: 0;
		z-index: 5;

		/* Only the button and the bar take taps; the space beside the button lets them through. */
		pointer-events: none;

		@include respond-to(md) {
			display: none;
		}
	}

	.bottom-nav__estimate {
		@include cta-colors;

		display: flex;
		justify-content: flex-end;
		padding: 0 $margin-compact $space-4;

		> :global(*) {
			box-shadow: var(--m3-elevation-3);
			pointer-events: auto;
		}
	}

	.bottom-nav__bar {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		padding-block-end: $safe-area-bottom;
		background-color: var(--m3c-surface-container);
		pointer-events: auto;
	}

	.bottom-nav__tab {
		@include type(label-medium);

		display: flex;
		flex-direction: column;
		gap: $space-1;
		align-items: center;
		justify-content: center;
		min-height: $bottom-nav-height;
		color: var(--m3c-on-surface-variant);
		text-decoration: none;

		&[aria-current='page'] {
			@include type(label-medium-emphasized);

			color: var(--m3c-on-surface);
		}

		&:focus-visible {
			outline-offset: -4px;
		}
	}

	/* The pill behind the icon marks the current page and shows hover and press. */
	.bottom-nav__icon {
		position: relative;
		display: grid;
		place-items: center;
		width: 64px;
		height: 32px;
		border-radius: var(--m3-shape-full);

		[aria-current='page'] > & {
			background-color: var(--m3c-secondary-container);
			color: var(--m3c-on-secondary-container);
		}
	}
</style>
