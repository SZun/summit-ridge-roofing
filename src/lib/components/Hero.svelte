<script lang="ts">
	import iconCall from '@ktibow/iconset-material-symbols/call-outline-rounded';
	import iconCheck from '@ktibow/iconset-material-symbols/check-rounded';
	import iconVerifiedUser from '@ktibow/iconset-material-symbols/verified-user-outline-rounded';
	import iconPremium from '@ktibow/iconset-material-symbols/workspace-premium-outline-rounded';
	import { Button, Icon } from 'm3-svelte';
	import heroPhoto from '#lib/assets/photos/hero-house.jpg?enhanced';
	import { hero, sectionIds } from '#lib/content.ts';
	import { site } from '#lib/site.ts';
</script>

<section class="hero" aria-labelledby="hero-title">
	<div class="hero__inner">
		<div class="hero__copy">
			<h1 id="hero-title" class="hero__title">{hero.title}</h1>
			<p class="hero__lead">{hero.lead}</p>

			<div class="hero__actions">
				<Button variant="filled" size="m" href="#{sectionIds.estimate}">Get a free estimate</Button>
				<Button variant="tonal" size="m" iconType="left" href="tel:{site.phone.e164}">
					<Icon icon={iconCall} />Call {site.phone.display}
				</Button>
			</div>

			<ul class="hero__highlights">
				{#each hero.highlights as highlight (highlight)}
					<li class="hero__highlight"><Icon icon={iconCheck} size={18} />{highlight}</li>
				{/each}
			</ul>
		</div>

		<div class="hero__media">
			<enhanced:img
				class="hero__photo"
				src={heroPhoto}
				alt="Two-story gray house with a new dark asphalt shingle roof"
				sizes="(min-width: 1200px) 560px, (min-width: 840px) 45vw, 100vw"
				fetchpriority="high"
			/>
			<div class="hero__trust">
				<p class="hero__trust-item">
					<span class="hero__trust-icon"><Icon icon={iconVerifiedUser} size={24} /></span><span>
						Licensed and insured
					</span>
				</p>
				<p class="hero__trust-item">
					<span class="hero__trust-icon"><Icon icon={iconPremium} size={24} /></span><span>
						10-year warranty
					</span>
				</p>
			</div>
		</div>
	</div>
</section>

<style lang="scss">
	.hero {
		padding-block: $space-lg $section-padding-compact;
		background-color: var(--m3c-primary-container);
		color: var(--m3c-primary-fixed);

		@include respond-to(md) {
			padding-block: $space-xl $section-padding-expanded;
		}
	}

	.hero__inner {
		@include content-column;

		display: grid;
		gap: 3rem;
		align-items: center;

		@include respond-to(md) {
			grid-template-columns: 7fr 5fr;
			gap: $gutter * 2;
		}
	}

	.hero__title {
		@include display-type(clamp(2.25rem, 1.4rem + 3.6vw, 3.5625rem));

		max-width: 13ch;
		margin: 0;
	}

	.hero__lead {
		@include readable-text($type-lead);

		max-width: 52ch;
		margin: $space-lg 0 0;
	}

	.hero__actions {
		@include cta-colors;

		display: flex;
		flex-wrap: wrap;
		gap: $space-sm $space-md;
		margin-block-start: $space-lg;
	}

	.hero__highlights {
		display: flex;
		flex-wrap: wrap;
		gap: $space-sm $space-lg;
		margin: $space-lg 0 0;
		padding: 0;
		list-style: none;
	}

	.hero__highlight {
		@apply --m3-label-large;

		display: inline-flex;
		gap: $space-xs;
		align-items: center;
	}

	.hero__media {
		position: relative;
		margin-block-end: $space-lg;

		@include respond-to(md) {
			margin-block-end: 0;
		}
	}

	.hero__photo {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: $shape-extra-extra-large;
		animation: hero-photo-enter 500ms var(--m3-timing-function-emphasized-decel) both;

		@include respond-to(md) {
			aspect-ratio: 4 / 5;
		}

		@media (prefers-reduced-motion: reduce) {
			animation: none;
		}
	}

	.hero__trust {
		position: absolute;
		bottom: -$space-lg;
		left: $space-md;
		display: grid;
		gap: $space-sm;
		padding: $space-md 1.25rem;
		border-radius: var(--m3-shape-large);
		background-color: var(--m3c-surface-container-lowest);
		color: var(--m3c-on-surface);
		box-shadow: var(--m3-elevation-2);

		@include respond-to(md) {
			bottom: $space-lg;
			left: -$space-lg;
		}
	}

	.hero__trust-item {
		@apply --m3-title-small;

		display: flex;
		gap: $space-sm;
		align-items: center;
		margin: 0;
		color: var(--m3c-on-surface);
	}

	.hero__trust-icon {
		display: grid;
		color: var(--m3c-primary);
	}

	@keyframes hero-photo-enter {
		from {
			opacity: 0;
			transform: scale(0.96);
		}
	}
</style>
