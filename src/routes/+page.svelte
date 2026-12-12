<script lang="ts">
	import { PUBLIC_CONTACT_ENDPOINT } from '$app/env/public';
	import About from '#lib/components/About.svelte';
	import ActionBar from '#lib/components/ActionBar.svelte';
	import EstimateSection from '#lib/components/EstimateSection.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import ProjectGallery from '#lib/components/ProjectGallery.svelte';
	import Services from '#lib/components/Services.svelte';
	import { sectionIds } from '#lib/content.ts';
	import { site } from '#lib/site.ts';
	import { isActionBarVisible } from '#lib/visibility.ts';

	const HERO_ACTIONS_ID = 'hero-actions';

	// Until the observer reports, assume the visitor is at the top with the hero actions in view.
	let isHeroActionsInView = $state(true);
	let isEstimateInView = $state(false);
	let isEditingForm = $state(false);

	$effect(() => {
		const heroActions = document.getElementById(HERO_ACTIONS_ID);
		const estimate = document.getElementById(sectionIds.estimate);
		if (!heroActions || !estimate || !('IntersectionObserver' in window)) return;

		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries) {
				if (entry.target === heroActions) isHeroActionsInView = entry.isIntersecting;
				if (entry.target === estimate) isEstimateInView = entry.isIntersecting;
			}
		});
		observer.observe(heroActions);
		observer.observe(estimate);

		const onFocusIn = () => (isEditingForm = true);
		const onFocusOut = () => (isEditingForm = false);
		estimate.addEventListener('focusin', onFocusIn);
		estimate.addEventListener('focusout', onFocusOut);

		return () => {
			observer.disconnect();
			estimate.removeEventListener('focusin', onFocusIn);
			estimate.removeEventListener('focusout', onFocusOut);
		};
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
<ActionBar visible={isActionBarVisible({ isHeroActionsInView, isEstimateInView, isEditingForm })} />
