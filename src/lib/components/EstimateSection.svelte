<script lang="ts">
	import iconLocation from '@ktibow/iconset-material-symbols/location-on-outline-rounded';
	import iconMail from '@ktibow/iconset-material-symbols/mail-outline-rounded';
	import iconSchedule from '@ktibow/iconset-material-symbols/schedule-outline-rounded';
	import { Icon } from 'm3-svelte';
	import { estimateSection, sectionIds } from '#lib/content.ts';
	import { site } from '#lib/site.ts';
	import EstimateForm from './EstimateForm.svelte';
	import Section from './Section.svelte';

	let { endpoint }: { endpoint: string } = $props();

	const details = [
		{ icon: iconSchedule, label: 'Hours', value: site.hours },
		{ icon: iconLocation, label: 'Service area', value: site.serviceArea }
	];
</script>

<Section
	id={sectionIds.estimate}
	title={estimateSection.title}
	lead={estimateSection.lead}
	tone="container"
>
	<div class="estimate">
		<div class="estimate__panel">
			<EstimateForm {endpoint} />
		</div>

		<aside class="estimate__contact" aria-labelledby="estimate-call-title">
			<h3 id="estimate-call-title" class="estimate__contact-title">{estimateSection.callTitle}</h3>
			<a class="estimate__phone" href="tel:{site.phone.e164}">{site.phone.display}</a>
			<dl class="estimate__details">
				<div class="estimate__detail">
					<dt class="estimate__detail-label"><Icon icon={iconMail} size={20} />Email</dt>
					<dd class="estimate__detail-value">
						<a class="estimate__detail-link" href="mailto:{site.email}">{site.email}</a>
					</dd>
				</div>
				{#each details as detail (detail.label)}
					<div class="estimate__detail">
						<dt class="estimate__detail-label">
							<Icon icon={detail.icon} size={20} />{detail.label}
						</dt>
						<dd class="estimate__detail-value">{detail.value}</dd>
					</div>
				{/each}
			</dl>
		</aside>
	</div>
</Section>

<style lang="scss">
	.estimate {
		display: grid;
		gap: $space-lg;

		// The form comes first in reading order (it's why visitors came); wide layouts show contact on the left.
		@include respond-to(md) {
			grid-template-columns: 5fr 7fr;
			grid-template-areas: 'contact panel';
			gap: $gutter * 2;
			align-items: start;
		}
	}

	.estimate__contact {
		@include respond-to(md) {
			grid-area: contact;
		}
	}

	.estimate__contact-title {
		@apply --m3-title-large;

		margin: 0;
		font-weight: $font-weight-strong;
	}

	.estimate__phone {
		@include display-type($type-heading);

		display: inline-flex;
		align-items: center;
		min-height: $tap-target-min;
		margin-block: $space-sm $space-lg;
		color: var(--m3c-primary);
		text-decoration-thickness: 2px;
		text-underline-offset: 6px;
	}

	.estimate__details {
		display: grid;
		gap: 1.25rem;
		margin: 0;
	}

	.estimate__detail-label {
		@apply --m3-label-large;

		display: flex;
		gap: $space-sm;
		align-items: center;
		color: var(--m3c-on-surface-variant);
	}

	.estimate__detail-value {
		@apply --m3-body-large;

		margin: $space-xs 0 0 28px;
		color: var(--m3c-on-surface);
	}

	.estimate__detail-link {
		color: inherit;
		text-underline-offset: 3px;
	}

	.estimate__panel {
		padding: $space-lg $space-md;
		border-radius: var(--m3-shape-extra-large);
		background-color: var(--m3c-surface-container-lowest);

		@include respond-to(sm) {
			padding: $space-lg;
		}

		@include respond-to(md) {
			grid-area: panel;
			padding: 2.5rem;
		}
	}
</style>
