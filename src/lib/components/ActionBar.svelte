<script lang="ts">
	import iconCall from '@ktibow/iconset-material-symbols/call-outline-rounded';
	import iconRequestQuote from '@ktibow/iconset-material-symbols/request-quote-outline-rounded';
	import { Button, Icon } from 'm3-svelte';
	import { sectionIds } from '#lib/content.ts';
	import { site } from '#lib/site.ts';

	let { visible }: { visible: boolean } = $props();
</script>

<!--
	A bottom action bar for compact windows: full width and in thumb reach. It replaces the hero actions
	once they scroll away and steps aside at the form. Hidden, it is inert so its links leave the tab order.
-->
<nav
	class="action-bar"
	class:action-bar--hidden={!visible}
	aria-label="Quick actions"
	inert={!visible}
>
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
		display: grid;
		grid-template-columns: 1fr 1.4fr;
		gap: $space-2;
		padding: $space-2 $margin-compact calc($space-2 + $safe-area-bottom);
		background-color: var(--m3c-surface-container);
		box-shadow: var(--m3-elevation-2);
		transition:
			transform 300ms var(--m3-timing-function-emphasized-decel),
			visibility 0s;

		@media (prefers-reduced-motion: reduce) {
			transition: none;
		}

		@include respond-to(md) {
			display: none;
		}
	}

	.action-bar--hidden {
		visibility: hidden;
		transform: translateY(100%);
		transition:
			transform 200ms var(--m3-timing-function-emphasized-accel, ease-in),
			visibility 0s 200ms;
	}

	.action-bar__action {
		display: grid;
	}

	.action-bar__action--estimate {
		@include cta-colors;
	}
</style>
