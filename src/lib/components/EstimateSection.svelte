<script lang="ts">
	import iconEmergency from '@ktibow/iconset-material-symbols/emergency-home-outline-rounded';
	import iconLocation from '@ktibow/iconset-material-symbols/location-on-outline-rounded';
	import iconMail from '@ktibow/iconset-material-symbols/mail-outline-rounded';
	import iconSchedule from '@ktibow/iconset-material-symbols/schedule-outline-rounded';
	import { Button, Icon } from 'm3-svelte';
	import { estimateSection, sectionIds } from '#lib/content.ts';
	import { estimateHref } from '#lib/navigation.ts';
	import { site } from '#lib/site.ts';
	import Section from './Section.svelte';

	const details = [
		{ icon: iconSchedule, label: 'Office hours', value: site.hours },
		{ icon: iconEmergency, label: 'Storm line', value: site.stormLine },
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
		<!-- The one estimate flow lives in EstimateSheet.svelte; the layout opens it for this link. -->
		<div class="estimate__start">
			<h3 class="estimate__start-title">{estimateSection.startTitle}</h3>
			<p class="estimate__start-text">{estimateSection.startText}</p>
			<Button variant="filled" size="m" href={estimateHref()}>Start your free estimate</Button>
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

		/* minmax(0, …) lets the column shrink below its longest word (the email address). */
		grid-template-columns: minmax(0, 1fr);
		gap: $space-8;

		// The estimate card comes first in reading order (it's why visitors came); wide layouts show contact on the left.
		@include respond-to(md) {
			gap: $section-gap;
			grid-template-columns: 5fr 7fr;
			grid-template-areas: 'contact panel';
			align-items: start;
		}
	}

	.estimate__start {
		@include card;
		@include cta-colors;

		display: grid;
		gap: $space-4;
		justify-items: start;
		padding: $space-4;

		@include below(sm) {
			justify-items: stretch;
		}

		@include respond-to(md) {
			grid-area: panel;
			padding: $space-8;
			background-color: var(--m3c-surface-container-lowest);
		}
	}

	.estimate__start-title {
		@include type(title-large);

		margin: 0;
	}

	.estimate__start-text {
		@include type(body-large);

		margin: 0;
		color: var(--m3c-on-surface-variant);
	}

	.estimate__contact {
		@include respond-to(md) {
			grid-area: contact;
		}
	}

	.estimate__contact-title {
		@include type(title-large);

		margin: 0;
	}

	.estimate__phone {
		@include type(headline-small);

		display: inline-flex;
		align-items: center;
		min-height: $tap-target-min;
		margin-block: $space-2 $space-8;
		color: var(--m3c-primary);
		text-decoration-thickness: 2px;
		text-underline-offset: 6px;
	}

	.estimate__details {
		display: grid;
		gap: $space-4;
		margin: 0;
	}

	.estimate__detail-label {
		@include type(label-large);

		display: flex;
		gap: $space-2;
		align-items: center;
		color: var(--m3c-on-surface-variant);
	}

	.estimate__detail-value {
		@include type(body-large);

		margin: $space-1 0 0 calc($icon-size-small + $space-2);
		color: var(--m3c-on-surface);
	}

	.estimate__detail-link {
		overflow-wrap: anywhere;
		color: inherit;
		text-underline-offset: 3px;
	}
</style>
