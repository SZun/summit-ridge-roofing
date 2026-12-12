<script lang="ts">
	import { Button } from 'm3-svelte';
</script>

<svelte:head>
	<title>Summit Ridge Roofing</title>
</svelte:head>

<main class="home">
	<h1 class="home__title">Summit Ridge Roofing</h1>
	<div class="home__actions">
		<Button variant="filled" href="#contact">Get a free quote</Button>
	</div>

	<section id="contact" class="home__section" aria-labelledby="contact-heading">
		<h2 id="contact-heading" class="home__section-title">Contact us</h2>
	</section>
</main>

<style lang="scss">
	.home {
		max-width: $container-max-width;
		margin-inline: auto;
		padding: $space-lg $space-md;

		@include respond-to(md) {
			padding-block: $space-xl;
		}
	}

	.home__title {
		@apply --m3-display-small;

		margin-block: 0 $space-md;
	}

	.home__actions {
		display: flex;
		gap: $space-sm;
	}

	.home__section {
		padding-block: $space-xl;
	}

	.home__section-title {
		@apply --m3-headline-medium;

		margin: 0;
	}
</style>
