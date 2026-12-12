<script lang="ts">
	import ProjectGallery from '#lib/components/ProjectGallery.svelte';
	import Reviews from '#lib/components/Reviews.svelte';
	import { site } from '#lib/site.ts';
</script>

<svelte:head>
	<title>Recent roofing projects and reviews | {site.name}</title>
</svelte:head>

<ProjectGallery headingLevel={1} />
<Reviews />
