<script lang="ts">
	import EstimateSection from '#lib/components/EstimateSection.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import HowItWorks from '#lib/components/HowItWorks.svelte';
	import ProjectGallery from '#lib/components/ProjectGallery.svelte';
	import Reviews from '#lib/components/Reviews.svelte';
	import Services from '#lib/components/Services.svelte';
	import TrustBar from '#lib/components/TrustBar.svelte';
	import { site } from '#lib/site.ts';
</script>

<svelte:head>
	<title>{site.name}: roofing, repairs and hail damage on the Front Range</title>
</svelte:head>

<Hero />
<TrustBar />
<Services />
<ProjectGallery isPreview />
<Reviews />
<HowItWorks />
<EstimateSection />
