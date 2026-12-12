<script lang="ts">
	import '../styles/m3.css';
	import '../styles/global.scss';
	import touchIcon from '#lib/assets/apple-touch-icon.png';
	import favicon from '#lib/assets/favicon.svg';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import TopAppBar from '#lib/components/TopAppBar.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} type="image/svg+xml" />
	<link rel="apple-touch-icon" href={touchIcon} />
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
	}

	.app__main {
		flex: 1;
		outline: none;
	}
</style>
