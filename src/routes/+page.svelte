<script lang="ts">
	import { PUBLIC_CONTACT_ENDPOINT } from '$app/env/public';
	import About from '#lib/components/About.svelte';
	import EstimateFab from '#lib/components/EstimateFab.svelte';
	import EstimateSection from '#lib/components/EstimateSection.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import ProjectGallery from '#lib/components/ProjectGallery.svelte';
	import Services from '#lib/components/Services.svelte';
	import { sectionIds } from '#lib/content.ts';
	import { site } from '#lib/site.ts';

	let isEstimateInView = $state(false);

	$effect(() => {
		const estimate = document.getElementById(sectionIds.estimate);
		if (!estimate || !('IntersectionObserver' in window)) return;

		const observer = new IntersectionObserver(([entry]) => {
			isEstimateInView = entry.isIntersecting;
		});
		observer.observe(estimate);
		return () => observer.disconnect();
	});
</script>

<svelte:head>
	<title>{site.name}: roofing, repairs and hail damage on the Front Range</title>
</svelte:head>

<Hero />
<Services />
<About />
<ProjectGallery />
<EstimateSection endpoint={PUBLIC_CONTACT_ENDPOINT} />
<EstimateFab hidden={isEstimateInView} />
