<script lang="ts">
	import iconRoofing from '@ktibow/iconset-material-symbols/roofing-rounded';
	import { Icon } from 'm3-svelte';
	import { site } from '#lib/site.ts';

	const year = new Date().getFullYear();
	const { street, city, region, postalCode } = site.address;
</script>

<footer class="site-footer">
	<div class="site-footer__inner">
		<div class="site-footer__brand">
			<span class="site-footer__logo"><Icon icon={iconRoofing} size={22} /></span>
			<span class="site-footer__name">{site.name}</span>
		</div>

		<address class="site-footer__contact">
			<span>{street}, {city}, {region} {postalCode}</span>
			<a class="site-footer__link" href="tel:{site.phone.e164}">{site.phone.display}</a>
			<a class="site-footer__link" href="mailto:{site.email}">{site.email}</a>
		</address>

		<div class="site-footer__legal">
			<p class="site-footer__text">{site.license}</p>
			<p class="site-footer__text">
				Photos from <a class="site-footer__link" href="https://unsplash.com">Unsplash</a>. © {year}
				{site.name}.
			</p>
		</div>
	</div>
</footer>

<style lang="scss">
	.site-footer {
		/* On phones the footer runs on under the tab bar and its floating button (BottomNav.svelte), so they
		   never cover its last line. */
		padding-block: $section-gap
			calc($section-gap + $bottom-nav-height + $floating-button-height + $safe-area-bottom);

		@include respond-to(md) {
			padding-block-end: $section-gap;
		}

		background-color: var(--m3c-inverse-surface);
		color: var(--m3c-inverse-on-surface);
	}

	.site-footer__inner {
		@include content-column;

		display: grid;
		gap: $space-8;

		@include respond-to(md) {
			grid-template-columns: 1fr 1fr 1fr;
			align-items: start;
		}
	}

	.site-footer__brand {
		display: flex;
		gap: $space-2;
		align-items: center;
	}

	.site-footer__logo {
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		border-radius: var(--m3-shape-medium);
		background-color: var(--m3c-inverse-primary);
		color: var(--m3c-inverse-surface);
	}

	.site-footer__name {
		@include type(title-large);
	}

	.site-footer__contact {
		@include type(body-medium);

		display: grid;
		gap: $space-1;
		font-style: normal;
	}

	.site-footer__legal {
		display: grid;
		gap: $space-2;
	}

	.site-footer__text {
		@include type(body-small);

		margin: 0;
	}

	.site-footer__link {
		overflow-wrap: anywhere;
		display: inline-flex;
		align-items: center;
		min-height: 24px;
		color: inherit;
		text-underline-offset: 3px;
	}
</style>
