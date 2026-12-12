<script lang="ts">
	import type { IconifyIcon } from '@iconify/types';
	import { Icon, pathSoftBurst } from 'm3-svelte';

	type Tone = 'primary' | 'secondary' | 'tertiary';

	let {
		icon,
		tone = 'primary',
		size = 72
	}: { icon: IconifyIcon; tone?: Tone; size?: number } = $props();

	const SHAPE_VIEWBOX = '0 0 380 380';
</script>

<!-- A Material 3 Expressive shape behind a Material Symbol. Decorative: the text beside it carries the meaning. -->
<span class="icon-badge icon-badge--{tone}" style:--icon-badge-size="{size}px" aria-hidden="true">
	<svg class="icon-badge__shape" viewBox={SHAPE_VIEWBOX}>
		<path d={pathSoftBurst} />
	</svg>
	<span class="icon-badge__icon">
		<Icon {icon} size={Math.round(size * 0.45)} />
	</span>
</span>

<style lang="scss">
	.icon-badge {
		position: relative;
		display: inline-grid;
		flex-shrink: 0;
		place-items: center;
		width: var(--icon-badge-size);
		height: var(--icon-badge-size);
	}

	.icon-badge__shape {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.icon-badge__icon {
		position: relative;
		display: grid;
	}

	.icon-badge--primary {
		color: var(--m3c-on-primary-container);
		fill: var(--m3c-primary-container);
	}

	.icon-badge--secondary {
		color: var(--m3c-on-secondary-container);
		fill: var(--m3c-secondary-container);
	}

	.icon-badge--tertiary {
		color: var(--m3c-on-tertiary);
		fill: var(--m3c-tertiary);
	}
</style>
