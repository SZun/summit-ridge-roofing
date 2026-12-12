<script lang="ts">
	import { PUBLIC_CONTACT_ENDPOINT } from '$app/env/public';
	import About from '#lib/components/About.svelte';
	import ActionBar from '#lib/components/ActionBar.svelte';
	import EstimateSection from '#lib/components/EstimateSection.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import ProjectGallery from '#lib/components/ProjectGallery.svelte';
	import Services from '#lib/components/Services.svelte';
	import { site } from '#lib/site.ts';
</script>

<svelte:head>
	<title>{site.name}: roofing, repairs and hail damage on the Front Range</title>
</svelte:head>

<Hero />
<Services />
<About />
<ProjectGallery />
<EstimateSection endpoint={PUBLIC_CONTACT_ENDPOINT} />
<ActionBar />
