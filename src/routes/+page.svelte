<script lang="ts">
	import { onMount } from 'svelte';
	import { PUBLIC_CONTACT_ENDPOINT } from '$app/env/public';
	import About from '#lib/components/About.svelte';
	import ActionBar from '#lib/components/ActionBar.svelte';
	import EstimateSection from '#lib/components/EstimateSection.svelte';
	import EstimateSheet from '#lib/components/EstimateSheet.svelte';
	import Faq from '#lib/components/Faq.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import HowItWorks from '#lib/components/HowItWorks.svelte';
	import ProjectGallery from '#lib/components/ProjectGallery.svelte';
	import Reviews from '#lib/components/Reviews.svelte';
	import ServiceArea from '#lib/components/ServiceArea.svelte';
	import Services from '#lib/components/Services.svelte';
	import { sectionIds } from '#lib/content.ts';
	import type { EstimateSheetHandle } from '#lib/estimate/steps.ts';
	import { PHONE_QUERY } from '#lib/layout.ts';
	import { site } from '#lib/site.ts';

	const ESTIMATE_LINK = `a[href="#${sectionIds.estimate}"]`;

	let sheet = $state<EstimateSheetHandle>();
	// False until the page is interactive: without JavaScript, phones keep the inline form.
	let hasSheet = $state(false);

	onMount(() => {
		hasSheet = true;
	});

	/** On phones, every link to the estimate section opens the step-by-step sheet instead. */
	function openSheetOnPhones(event: MouseEvent) {
		const link = event.target instanceof Element ? event.target.closest(ESTIMATE_LINK) : null;
		if (!(link instanceof HTMLElement) || !window.matchMedia(PHONE_QUERY).matches) return;
		event.preventDefault();
		sheet?.show(link.dataset.service);
	}
</script>

<!-- Capture phase: the click is claimed before SvelteKit's router starts a hash navigation for it. -->
<svelte:document onclickcapture={openSheetOnPhones} />

<svelte:head>
	<title>{site.name}: roofing, repairs and hail damage on the Front Range</title>
</svelte:head>

<Hero />
<Services />
<Reviews />
<ProjectGallery />
<HowItWorks />
<About />
<ServiceArea />
<Faq />
<EstimateSection endpoint={PUBLIC_CONTACT_ENDPOINT} {hasSheet} />
<EstimateSheet bind:this={sheet} endpoint={PUBLIC_CONTACT_ENDPOINT} />
<ActionBar />
