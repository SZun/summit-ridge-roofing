<script lang="ts">
	import Faq from '#lib/components/Faq.svelte';
	import HowItWorks from '#lib/components/HowItWorks.svelte';
	import Services from '#lib/components/Services.svelte';
	import { site } from '#lib/site.ts';
</script>

<svelte:head>
	<title>Roofing services: replacement, repairs and hail damage | {site.name}</title>
</svelte:head>

<Services headingLevel={1} />
<HowItWorks tone="low" />
<Faq tone="surface" />
