<script lang="ts">
	import '../styles/m3.css';
	import '../styles/global.scss';
	import archivoLatin from '@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2?url';
	import { PUBLIC_CONTACT_ENDPOINT } from '$app/env/public';
	import { resolve } from '$app/paths';
	import touchIcon from '#lib/assets/apple-touch-icon.png';
	import favicon from '#lib/assets/favicon.svg';
	import BottomNav from '#lib/components/BottomNav.svelte';
	import EstimateSheet from '#lib/components/EstimateSheet.svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import TopAppBar from '#lib/components/TopAppBar.svelte';
	import type { EstimateSheetHandle } from '#lib/estimate/steps.ts';
	import { ESTIMATE_LINK_SELECTOR } from '#lib/navigation.ts';
	import { surfaceColors } from '#lib/theme-colors.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	let sheet = $state<EstimateSheetHandle>();

	/** Every estimate link opens the step-by-step sheet, with the link's service already chosen. */
	function openSheet(event: MouseEvent) {
		const link =
			event.target instanceof Element ? event.target.closest(ESTIMATE_LINK_SELECTOR) : null;
		if (!(link instanceof HTMLElement)) return;
		event.preventDefault();
		sheet?.show(link.dataset.service);
	}
</script>

<!-- Capture phase: the click is claimed before SvelteKit's router starts a navigation for it. -->
<svelte:document onclickcapture={openSheet} />

<svelte:head>
	<link rel="icon" href={favicon} type="image/svg+xml" />
	<link rel="apple-touch-icon" href={touchIcon} />
	<link rel="manifest" href={resolve('/manifest.webmanifest')} />
	<!-- The only font file an English page needs; preloading it avoids a late swap of the headline. -->
	<link rel="preload" href={archivoLatin} as="font" type="font/woff2" crossorigin="" />
	<meta name="theme-color" content={surfaceColors.light} media="(prefers-color-scheme: light)" />
	<meta name="theme-color" content={surfaceColors.dark} media="(prefers-color-scheme: dark)" />
</svelte:head>

<div id="top" class="app">
	<TopAppBar />
	<main id="main" class="app__main" tabindex="-1">
		{@render children()}
	</main>
	<SiteFooter />
	<BottomNav />
</div>
<EstimateSheet bind:this={sheet} endpoint={PUBLIC_CONTACT_ENDPOINT} />

<style lang="scss">
	.app {
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
		background-color: var(--m3c-surface);
	}

	.app__main {
		flex: 1;
		outline: none;
	}
</style>
