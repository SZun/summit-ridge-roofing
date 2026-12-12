<script lang="ts">
	import iconCall from '@ktibow/iconset-material-symbols/call-outline-rounded';
	import iconRoofing from '@ktibow/iconset-material-symbols/roofing-rounded';
	import { Button, Icon } from 'm3-svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { estimateHref, sitePages } from '#lib/navigation.ts';
	import { site } from '#lib/site.ts';

	// The wordmark already leads home.
	const topLinks = sitePages.filter((link) => link.path !== '/');

	let isScrolled = $state(false);
</script>

<svelte:window onscroll={() => (isScrolled = window.scrollY > 0)} />

<a class="skip-link" href="#main">Skip to content</a>

<header class="top-app-bar" class:top-app-bar--scrolled={isScrolled}>
	<div class="top-app-bar__row">
		<a class="top-app-bar__brand" href={resolve('/')} aria-label="{site.name} home">
			<span class="top-app-bar__logo"><Icon icon={iconRoofing} size={22} /></span>
			<span class="top-app-bar__name">{site.name}</span>
		</a>

		<nav class="top-app-bar__nav" aria-label="Site pages">
			{#each topLinks as link (link.path)}
				<a
					class="top-app-bar__link m3-layer"
					href={resolve(link.path)}
					aria-current={page.route.id === link.path ? 'page' : undefined}
				>
					{link.label}
				</a>
			{/each}
		</nav>

		<div class="top-app-bar__actions">
			<a class="top-app-bar__call m3-layer" href="tel:{site.phone.e164}">
				<Icon icon={iconCall} size={20} />
				<span class="top-app-bar__call-label">Call {site.phone.display}</span>
			</a>
			<span class="top-app-bar__estimate">
				<Button variant="filled" size="m" href={estimateHref()}>Get estimate</Button>
			</span>
		</div>
	</div>
</header>

<style lang="scss">
	.skip-link {
		@include visually-hidden;

		&:focus {
			position: fixed;
			top: $space-2;
			left: $space-2;
			z-index: 20;
			width: auto;
			height: auto;
			margin: 0;
			padding: $space-2 $space-4;
			clip-path: none;
			border-radius: var(--m3-shape-full);
			background-color: var(--m3c-inverse-surface);
			color: var(--m3c-inverse-on-surface);
		}
	}

	.top-app-bar {
		position: sticky;
		top: 0;
		z-index: 10;
		background-color: var(--m3c-surface);
		transition: background-color 300ms var(--m3-timing-function-emphasized-decel);

		@media (prefers-reduced-motion: reduce) {
			transition: none;
		}
	}

	.top-app-bar--scrolled {
		background-color: var(--m3c-surface-container);
	}

	.top-app-bar__row {
		@include content-column;

		/* Phones get an app bar: one row with the wordmark and a call button. The bottom action bar and
		   the page itself replace the section links. */
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-areas: 'brand actions';
		align-items: center;
		column-gap: $space-4;
		min-height: $app-bar-height;

		@include respond-to(md) {
			grid-template-columns: auto minmax(0, 1fr) auto;
			grid-template-areas: 'brand nav actions';
			min-height: 72px;
		}
	}

	.top-app-bar__brand {
		display: inline-flex;
		grid-area: brand;
		gap: $space-2;
		align-items: center;
		min-width: 0;
		min-height: $tap-target-min;
		color: var(--m3c-on-surface);
		text-decoration: none;
	}

	.top-app-bar__logo {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: var(--m3-shape-medium);
		background-color: var(--m3c-primary);
		color: var(--m3c-on-primary);
	}

	.top-app-bar__name {
		// The one documented exception: on compact windows the wordmark drops to a normal-width role so the
		// full name fits beside the call button; from `sm` it matches the footer wordmark.
		@include type(title-medium-emphasized);

		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;

		@include respond-to(sm) {
			@include type(title-large);
		}
	}

	.top-app-bar__nav {
		display: none;

		@include respond-to(md) {
			display: flex;
			grid-area: nav;
			gap: $space-1;
			justify-content: center;
		}
	}

	.top-app-bar__link {
		@include type(label-large);

		display: inline-flex;
		align-items: center;
		min-height: $tap-target-min;
		padding-inline: $space-4;
		border-radius: var(--m3-shape-full);
		color: var(--m3c-on-surface-variant);
		text-decoration: none;

		&[aria-current='page'] {
			background-color: var(--m3c-secondary-container);
			color: var(--m3c-on-secondary-container);
		}
	}

	.top-app-bar__actions {
		display: flex;
		grid-area: actions;
		gap: $space-2;
		align-items: center;
	}

	// On phones the bottom action bar takes over this action.
	.top-app-bar__estimate {
		@include cta-colors;

		display: none;

		@include respond-to(md) {
			display: contents;
		}
	}

	.top-app-bar__call {
		@include type(label-large);

		display: inline-flex;
		gap: $space-2;
		align-items: center;
		justify-content: center;
		min-width: 48px;
		min-height: 48px;
		border-radius: var(--m3-shape-full);

		@include respond-to(md) {
			min-width: 56px;
			min-height: 56px;
		}

		background-color: var(--m3c-secondary-container);
		color: var(--m3c-on-secondary-container);
		text-decoration: none;

		@include respond-to(lg) {
			padding-inline: $space-6;
		}
	}

	.top-app-bar__call-label {
		@include visually-hidden;

		@include respond-to(lg) {
			position: static;
			width: auto;
			height: auto;
			margin: 0;
			overflow: visible;
			clip-path: none;
		}
	}
</style>
