<script lang="ts">
	import '../styles/m3.css';
	import '../styles/global.scss';
	import { resolve } from '$app/paths';
	import archivoLatin from '@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2?url';
	import touchIcon from '#lib/assets/apple-touch-icon.png';
	import favicon from '#lib/assets/favicon.svg';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import TopAppBar from '#lib/components/TopAppBar.svelte';
	import { surfaceColors } from '#lib/theme-colors.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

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
</div>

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
