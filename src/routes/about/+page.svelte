<script lang="ts">
	import { PUBLIC_CONTACT_ENDPOINT } from '$app/env/public';
	import About from '#lib/components/About.svelte';
	import EstimateSection from '#lib/components/EstimateSection.svelte';
	import ServiceArea from '#lib/components/ServiceArea.svelte';
	import { site } from '#lib/site.ts';
</script>

<svelte:head>
	<title>About {site.name}: a local Front Range crew since {site.foundedYear}</title>
</svelte:head>

<About headingLevel={1} />
<ServiceArea />
<EstimateSection endpoint={PUBLIC_CONTACT_ENDPOINT} />
