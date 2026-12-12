<script lang="ts">
	import iconCall from '@ktibow/iconset-material-symbols/call-outline-rounded';
	import iconRequestQuote from '@ktibow/iconset-material-symbols/request-quote-outline-rounded';
	import { Button, Icon } from 'm3-svelte';
	import { sectionIds } from '#lib/content.ts';
	import { site } from '#lib/site.ts';
</script>

<!-- The phone's bottom action bar: the two things visitors come to do, always in thumb reach. -->
<nav class="action-bar" aria-label="Quick actions">
	<span class="action-bar__action">
		<Button variant="tonal" size="m" iconType="left" href="tel:{site.phone.e164}">
			<Icon icon={iconCall} />Call
		</Button>
	</span>
	<span class="action-bar__action action-bar__action--estimate">
		<Button variant="filled" size="m" iconType="left" href="#{sectionIds.estimate}">
			<Icon icon={iconRequestQuote} />Free estimate
		</Button>
	</span>
</nav>

<style lang="scss">
	.action-bar {
		position: fixed;
		right: 0;
		bottom: 0;
		left: 0;
		z-index: 5;

		/* Both buttons start at the width of their label and share what is left, so neither is cut off when
		   the visitor's text size is large. */
		display: flex;
		gap: $space-2;
		padding: $space-2 $margin-compact calc($space-2 + $safe-area-bottom);
		background-color: var(--m3c-surface-container);
		box-shadow: var(--m3-elevation-2);

		@include respond-to(md) {
			display: none;
		}
	}

	.action-bar__action {
		display: grid;
		flex: 1 0 auto;
	}

	.action-bar__action--estimate {
		flex: 1.4 1 auto;
		min-width: 0;

		@include cta-colors;
	}
</style>
