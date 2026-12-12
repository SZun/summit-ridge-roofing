<script lang="ts">
	import iconCheckCircle from '@ktibow/iconset-material-symbols/check-circle-outline-rounded';
	import iconError from '@ktibow/iconset-material-symbols/error-outline-rounded';
	import {
		Button,
		Icon,
		LoadingIndicator,
		SelectOutlined,
		TextFieldOutlined,
		TextFieldOutlinedMultiline
	} from 'm3-svelte';
	import { tick } from 'svelte';
	import {
		emptyEstimateRequest,
		serviceOptions,
		type EstimateField
	} from '#lib/estimate/fields.ts';
	import { submitEstimateRequest } from '#lib/estimate/submit.ts';
	import { validateEstimateRequest } from '#lib/estimate/validate.ts';
	import { site } from '#lib/site.ts';

	type Status = 'editing' | 'sending' | 'failed' | 'sent' | 'demo';

	let {
		endpoint,
		fetch = (...args: Parameters<typeof globalThis.fetch>) => globalThis.fetch(...args)
	}: { endpoint: string; fetch?: typeof globalThis.fetch } = $props();

	const FIELD_ORDER: EstimateField[] = ['name', 'phone', 'email', 'zip', 'service', 'message'];
	const SELECT_PLACEHOLDER = { value: '', text: 'Choose a service', disabled: true };

	let request = $state(emptyEstimateRequest());
	let hasTriedToSend = $state(false);
	let status = $state<Status>('editing');
	let form = $state<HTMLFormElement>();
	let confirmationHeading = $state<HTMLHeadingElement>();

	const validation = $derived(validateEstimateRequest(request));
	const visibleErrors = $derived(hasTriedToSend ? validation.errors : {});
	const isSending = $derived(status === 'sending');
	const isConfirmed = $derived(status === 'sent' || status === 'demo');

	const errorId = (field: EstimateField) => `estimate-${field}-error`;

	function fieldAria(field: EstimateField) {
		const hasError = Boolean(visibleErrors[field]);
		return {
			name: field,
			error: hasError,
			'aria-invalid': hasError,
			'aria-describedby': hasError ? errorId(field) : undefined
		};
	}

	async function focusFirstInvalidField() {
		await tick();
		const firstInvalid = FIELD_ORDER.find((field) => validation.errors[field]);
		form?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
	}

	async function confirm(result: 'sent' | 'demo') {
		status = result;
		await tick();
		confirmationHeading?.focus();
	}

	async function send() {
		status = 'sending';
		const result = await submitEstimateRequest(request, { endpoint, fetch });
		if (result.status === 'failed') status = 'failed';
		else await confirm(result.status);
	}

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		hasTriedToSend = true;
		// Bots that fill the honeypot see a normal confirmation, but nothing is sent.
		if (validation.isSpam) return confirm('demo');
		if (!validation.isValid) return focusFirstInvalidField();
		await send();
	}
</script>

{#snippet fieldError(field: EstimateField)}
	{#if visibleErrors[field]}
		<p id={errorId(field)} class="estimate-form__error">
			<Icon icon={iconError} size={16} />{visibleErrors[field]}
		</p>
	{/if}
{/snippet}

{#if isConfirmed}
	<div class="estimate-form__confirmation">
		<span class="estimate-form__confirmation-icon"><Icon icon={iconCheckCircle} size={40} /></span>
		<h3 bind:this={confirmationHeading} class="estimate-form__confirmation-title" tabindex="-1">
			Request sent
		</h3>
		<p class="estimate-form__confirmation-text">
			Thanks, {request.name.trim()}. We'll call you at {request.phone} within one business day to schedule
			your free inspection.
		</p>
		{#if status === 'demo'}
			<p class="estimate-form__demo-note">
				Demo mode: nothing was sent. Set PUBLIC_CONTACT_ENDPOINT to receive requests.
			</p>
		{/if}
	</div>
{:else}
	<form
		bind:this={form}
		class="estimate-form"
		novalidate
		aria-label="Estimate request"
		onsubmit={handleSubmit}
	>
		<div class="estimate-form__grid">
			<div class="estimate-form__field">
				<TextFieldOutlined
					label="Name"
					bind:value={request.name}
					autocomplete="name"
					required
					{...fieldAria('name')}
				/>
				{@render fieldError('name')}
			</div>
			<div class="estimate-form__field">
				<TextFieldOutlined
					label="Phone"
					bind:value={request.phone}
					type="tel"
					autocomplete="tel"
					required
					{...fieldAria('phone')}
				/>
				{@render fieldError('phone')}
			</div>
			<div class="estimate-form__field">
				<TextFieldOutlined
					label="Email (optional)"
					bind:value={request.email}
					type="email"
					autocomplete="email"
					{...fieldAria('email')}
				/>
				{@render fieldError('email')}
			</div>
			<div class="estimate-form__field">
				<TextFieldOutlined
					label="ZIP code"
					bind:value={request.zip}
					inputmode="numeric"
					autocomplete="postal-code"
					maxlength={5}
					required
					{...fieldAria('zip')}
				/>
				{@render fieldError('zip')}
			</div>
			<div class="estimate-form__field estimate-form__field--wide">
				<SelectOutlined
					label="Service needed"
					options={[SELECT_PLACEHOLDER, ...serviceOptions]}
					bind:value={request.service}
					width="100%"
					required
					{...fieldAria('service')}
				/>
				{@render fieldError('service')}
			</div>
			<div class="estimate-form__field estimate-form__field--wide">
				<TextFieldOutlinedMultiline
					label="Tell us about your roof (optional)"
					bind:value={request.message}
					rows={4}
					name="message"
				/>
			</div>
		</div>

		<div class="estimate-form__honeypot" aria-hidden="true">
			<label>
				Website
				<input bind:value={request.website} name="website" tabindex="-1" autocomplete="off" />
			</label>
		</div>

		{#if status === 'failed'}
			<p class="estimate-form__failure" role="alert">
				<Icon icon={iconError} size={20} />We couldn't send your request. Call {site.phone.display} or
				try again.
			</p>
		{/if}

		<div class="estimate-form__actions">
			<Button variant="filled" size="m" disabled={isSending}>
				{isSending ? 'Sending…' : 'Send request'}
			</Button>
			{#if isSending}
				<LoadingIndicator size={32} center={false} aria-label="Sending your request" />
			{/if}
			<p class="estimate-form__privacy">We only use your details to contact you about your roof.</p>
		</div>
	</form>
{/if}

<style lang="scss">
	.estimate-form {
		--m3v-background: var(--m3c-surface-container-lowest);
	}

	.estimate-form__grid {
		display: grid;
		gap: $space-md;

		@include respond-to(sm) {
			grid-template-columns: 1fr 1fr;
		}
	}

	.estimate-form__field {
		display: grid;
		gap: $space-xs;
		align-content: start;
	}

	.estimate-form__field--wide {
		grid-column: 1 / -1;
	}

	.estimate-form__error {
		@include type(body-small);

		display: flex;
		gap: $space-xs;
		align-items: center;
		margin: 0;
		padding-inline: $space-md;
		color: var(--m3c-error);
	}

	.estimate-form__honeypot {
		@include visually-hidden;
	}

	.estimate-form__failure {
		@include type(body-medium);

		display: flex;
		gap: $space-sm;
		align-items: center;
		margin: $space-lg 0 0;
		padding: $space-md;
		border-radius: var(--m3-shape-medium);
		background-color: var(--m3c-error-container);
		color: var(--m3c-on-error-container);
	}

	.estimate-form__actions {
		@include cta-colors;

		display: flex;
		flex-wrap: wrap;
		gap: $space-md;
		align-items: center;
		margin-block-start: $space-lg;
	}

	.estimate-form__privacy {
		@include type(body-small);

		flex-basis: 100%;
		margin: 0;
		color: var(--m3c-on-surface-variant);
	}

	.estimate-form__confirmation {
		display: grid;
		gap: $space-md;
		justify-items: start;
		padding-block: $space-lg;
		animation: confirmation-enter 500ms var(--m3-timing-function-emphasized-decel) both;

		@media (prefers-reduced-motion: reduce) {
			animation: none;
		}
	}

	.estimate-form__confirmation-icon {
		display: grid;
		color: var(--m3c-primary);
	}

	.estimate-form__confirmation-title {
		@include type(headline-small);

		margin: 0;
		outline-offset: 4px;
	}

	.estimate-form__confirmation-text {
		@include type(lead);
		@include readable-measure;

		margin: 0;
	}

	.estimate-form__demo-note {
		@include type(body-medium);

		margin: 0;
		padding: $space-sm $space-md;
		border-radius: var(--m3-shape-small);
		background-color: var(--m3c-secondary-container);
		color: var(--m3c-on-secondary-container);
	}

	@keyframes confirmation-enter {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
	}
</style>
