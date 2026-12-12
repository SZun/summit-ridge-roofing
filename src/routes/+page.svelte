<script lang="ts">
	import { PUBLIC_CONTACT_ENDPOINT } from '$app/env/public';
	import EstimateSection from '#lib/components/EstimateSection.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import HowItWorks from '#lib/components/HowItWorks.svelte';
	import Reviews from '#lib/components/Reviews.svelte';
	import Services from '#lib/components/Services.svelte';
	import { site } from '#lib/site.ts';
</script>

<svelte:head>
	<title>{site.name}: roofing, repairs and hail damage on the Front Range</title>
</svelte:head>

<Hero />
<Services />
<Reviews />
<HowItWorks />
<EstimateSection endpoint={PUBLIC_CONTACT_ENDPOINT} />
