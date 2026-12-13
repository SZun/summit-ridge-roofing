<script lang="ts">
	import iconBack from '@ktibow/iconset-material-symbols/arrow-back-rounded';
	import iconCall from '@ktibow/iconset-material-symbols/call-outline-rounded';
	import iconCheckCircle from '@ktibow/iconset-material-symbols/check-circle-outline-rounded';
	import iconClose from '@ktibow/iconset-material-symbols/close-rounded';
	import iconError from '@ktibow/iconset-material-symbols/error-outline-rounded';
	import { Button, Icon, TextFieldOutlined, TextFieldOutlinedMultiline } from 'm3-svelte';
	import { tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { processSection } from '#lib/content.ts';
	import { clearDraft, loadDraft, saveDraft, sessionDraftStorage } from '#lib/estimate/draft.ts';
	import {
		emptyEstimateRequest,
		insuranceOptions,
		optionLabel,
		serviceLabel,
		serviceOptions,
		timingOptions,
		type EstimateField,
		type Option
	} from '#lib/estimate/fields.ts';
	import {
		errorsForStep,
		isUrgent,
		stepAfter,
		stepBefore,
		stepsFor,
		withService,
		type Step
	} from '#lib/estimate/steps.ts';
	import { submitEstimateRequest } from '#lib/estimate/submit.ts';
	import { validateEstimateRequest } from '#lib/estimate/validate.ts';
	import { site } from '#lib/site.ts';

	type Status = 'editing' | 'sending' | 'failed' | 'sent' | 'demo';

	let {
		endpoint,
		fetch = (...args: Parameters<typeof globalThis.fetch>) => globalThis.fetch(...args)
	}: { endpoint: string; fetch?: typeof globalThis.fetch } = $props();

	const CONTACT_FIELD_ORDER: EstimateField[] = ['name', 'phone', 'zip', 'email'];
	const NOT_ANSWERED = 'Not answered';

	let dialog = $state<HTMLDialogElement>();
	let heading = $state<HTMLHeadingElement>();
	let request = $state(emptyEstimateRequest());
	let step = $state<Step>('service');
	let status = $state<Status>('editing');
	let hasTriedToLeaveStep = $state(false);

	const steps = $derived(stepsFor(request));
	const stepNumber = $derived(steps.indexOf(step) + 1);
	const stepErrors = $derived(errorsForStep(step, request));
	const visibleErrors = $derived(hasTriedToLeaveStep ? stepErrors : {});
	const isDone = $derived(status === 'sent' || status === 'demo');
	const isSending = $derived(status === 'sending');
	const canGoBack = $derived(!isDone && stepBefore(step, request) !== undefined);
	const reviewRows = $derived([
		{ step: 'service' as const, label: 'Service', values: [serviceLabel(request.service)] },
		...(steps.includes('insurance')
			? [
					{
						step: 'insurance' as const,
						label: 'Insurance claim',
						values: [optionLabel(insuranceOptions, request.insurance) || NOT_ANSWERED]
					}
				]
			: []),
		{
			step: 'timing' as const,
			label: 'Timing',
			values: [optionLabel(timingOptions, request.timing) || NOT_ANSWERED]
		},
		{
			step: 'contact' as const,
			label: 'Contact',
			values: [request.name, request.phone, request.zip, request.email, request.message].filter(
				(value) => value.trim()
			)
		}
	]);

	const errorId = (field: EstimateField) => `sheet-${field}-error`;

	function fieldAria(field: EstimateField) {
		const hasError = Boolean(visibleErrors[field]);
		return {
			name: field,
			error: hasError,
			'aria-invalid': hasError,
			'aria-describedby': hasError ? errorId(field) : undefined
		};
	}

	/** Opens the sheet on its first step, with any saved answers and, optionally, a service chosen. */
	export function show(service?: string) {
		const draft = loadDraft(sessionDraftStorage());
		request = service ? withService(draft, service) : draft;
		status = 'editing';
		dialog?.showModal();
		void addHistoryEntry();
		void goTo('service');
	}

	/** A history entry of its own, so the phone's Back button closes the sheet instead of leaving the page. */
	function addHistoryEntry() {
		// The entry keeps the address of whichever page the sheet was opened on.
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- page.url is already resolved
		return goto(page.url.href, { state: { estimateSheet: true }, shallow: true });
	}

	async function goTo(target: Step) {
		step = target;
		hasTriedToLeaveStep = false;
		await focusHeading();
	}

	async function focusHeading() {
		await tick();
		heading?.focus();
	}

	async function focusFirstInvalidField() {
		await tick();
		const firstInvalid = CONTACT_FIELD_ORDER.find((field) => stepErrors[field]);
		if (firstInvalid) dialog?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
	}

	async function finish(result: 'sent' | 'demo') {
		clearDraft(sessionDraftStorage());
		status = result;
		await focusHeading();
	}

	async function send() {
		// Bots that fill the honeypot see a normal confirmation, but nothing is sent.
		if (validateEstimateRequest(request).isSpam) return finish('demo');
		status = 'sending';
		const result = await submitEstimateRequest(request, { endpoint, fetch });
		if (result.status === 'failed') status = 'failed';
		else await finish(result.status);
	}

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		if (isDone) return dialog?.close();
		if (Object.keys(stepErrors).length > 0) {
			hasTriedToLeaveStep = true;
			return focusFirstInvalidField();
		}
		saveDraft(sessionDraftStorage(), request);
		const nextStep = stepAfter(step, request);
		if (nextStep) await goTo(nextStep);
		else await send();
	}

	function goBack() {
		const previousStep = stepBefore(step, request);
		if (previousStep) void goTo(previousStep);
	}

	/** Runs however the sheet closes: the Close button, Escape, Done, or the Back button. */
	function handleClose() {
		if (!isDone) saveDraft(sessionDraftStorage(), request);
		if (page.state.estimateSheet) history.back();
	}

	function closeOnBackButton() {
		if (!dialog?.open) return;
		// The Back button cannot be refused, so while a request is in flight the entry is put back.
		if (isSending) void addHistoryEntry();
		else dialog.close();
	}

	/** Escape must not close the sheet mid-send, or the visitor never learns whether it worked. */
	function keepOpenWhileSending(event: Event) {
		if (isSending) event.preventDefault();
	}
</script>

<svelte:window onpopstate={closeOnBackButton} />

{#snippet fieldError(field: EstimateField)}
	{#if visibleErrors[field]}
		<p id={errorId(field)} class="sheet__error">
			<Icon icon={iconError} size={16} />{visibleErrors[field]}
		</p>
	{/if}
{/snippet}

{#snippet choices(
	question: string,
	name: string,
	options: readonly Option[],
	selected: string,
	choose: (value: string) => void
)}
	<fieldset class="sheet__choices">
		<legend class="sheet__legend">
			<h2 bind:this={heading} class="sheet__question" tabindex="-1">{question}</h2>
		</legend>
		{#each options as option (option.value)}
			<label class="sheet__choice m3-layer">
				<input
					class="sheet__radio"
					type="radio"
					{name}
					value={option.value}
					checked={selected === option.value}
					onchange={() => choose(option.value)}
				/>
				{option.text}
			</label>
		{/each}
	</fieldset>
{/snippet}

<dialog
	bind:this={dialog}
	class="sheet"
	aria-labelledby="sheet-title"
	onclose={handleClose}
	oncancel={keepOpenWhileSending}
>
	<header class="sheet__bar">
		{#if canGoBack}
			<button
				class="sheet__nav m3-layer"
				type="button"
				aria-label="Back"
				disabled={isSending}
				onclick={goBack}
			>
				<Icon icon={iconBack} size={24} />
			</button>
		{:else}
			<button
				class="sheet__nav m3-layer"
				type="button"
				aria-label="Close"
				onclick={() => dialog?.close()}
			>
				<Icon icon={iconClose} size={24} />
			</button>
		{/if}
		<p id="sheet-title" class="sheet__title">Free estimate</p>
		{#if !isDone}
			<p class="sheet__count">Step {stepNumber} of {steps.length}</p>
		{/if}
	</header>
	{#if !isDone}
		<progress
			class="sheet__progress"
			max={steps.length}
			value={stepNumber}
			aria-label="Steps completed"
		></progress>
	{/if}

	<form class="sheet__form" novalidate onsubmit={handleSubmit}>
		<div class="sheet__body">
			{#if isDone}
				<span class="sheet__done-icon"><Icon icon={iconCheckCircle} size={48} /></span>
				<h2 bind:this={heading} class="sheet__question" tabindex="-1">Request sent</h2>
				<p class="sheet__text">
					Thanks, {request.name.trim()}. We will call you at {request.phone} within one business day.
				</p>
				{#if status === 'demo'}
					<p class="sheet__note">
						Demo mode: nothing was sent. Set PUBLIC_CONTACT_ENDPOINT to receive requests.
					</p>
				{/if}
				<h3 class="sheet__subtitle">What happens next</h3>
				<ol class="sheet__next-steps">
					{#each processSection.steps.slice(1) as nextStep (nextStep.title)}
						<li class="sheet__next-step">
							<strong class="sheet__next-title">{nextStep.title}</strong>
							<span class="sheet__next-text">{nextStep.description}</span>
						</li>
					{/each}
				</ol>
			{:else if step === 'service'}
				{@render choices(
					'What do you need?',
					'service',
					serviceOptions,
					request.service,
					(value) => (request = withService(request, value))
				)}
				{#if visibleErrors.service}
					<p class="sheet__error" role="alert">
						<Icon icon={iconError} size={16} />{visibleErrors.service}
					</p>
				{/if}
			{:else if step === 'insurance'}
				{@render choices(
					'Is this an insurance claim?',
					'insurance',
					insuranceOptions,
					request.insurance,
					(value) => (request.insurance = value)
				)}
				<p class="sheet__hint">We document the damage and meet your adjuster at no cost.</p>
			{:else if step === 'timing'}
				{@render choices(
					'How soon do you need it?',
					'timing',
					timingOptions,
					request.timing,
					(value) => (request.timing = value)
				)}
				{#if isUrgent(request)}
					<div class="sheet__urgent">
						<p class="sheet__text">
							A leak should not wait for a form. Call and we will come tarp it.
						</p>
						<Button variant="tonal" size="m" iconType="left" href="tel:{site.phone.e164}">
							<Icon icon={iconCall} />Call {site.phone.display}
						</Button>
					</div>
				{/if}
			{:else if step === 'contact'}
				<h2 bind:this={heading} class="sheet__question" tabindex="-1">How do we reach you?</h2>
				<div class="sheet__fields">
					<div class="sheet__field">
						<TextFieldOutlined
							label="Full name"
							bind:value={request.name}
							autocomplete="name"
							required
							{...fieldAria('name')}
						/>
						{@render fieldError('name')}
					</div>
					<div class="sheet__field">
						<TextFieldOutlined
							label="Mobile number"
							bind:value={request.phone}
							type="tel"
							autocomplete="tel"
							required
							{...fieldAria('phone')}
						/>
						{@render fieldError('phone')}
						<p class="sheet__hint">We call or text only to schedule your inspection.</p>
					</div>
					<div class="sheet__field">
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
					<div class="sheet__field">
						<TextFieldOutlined
							label="Email (optional)"
							bind:value={request.email}
							type="email"
							autocomplete="email"
							{...fieldAria('email')}
						/>
						{@render fieldError('email')}
					</div>
					<div class="sheet__field">
						<TextFieldOutlinedMultiline
							label="Anything we should know? (optional)"
							bind:value={request.message}
							rows={3}
							name="message"
						/>
					</div>
				</div>
				<!-- A trap for bots. `inert` keeps keyboards, screen readers and in-page search out of it. -->
				<div class="sheet__honeypot" aria-hidden="true" inert>
					<label>
						Leave this field empty
						<input bind:value={request.website} name="website" tabindex="-1" autocomplete="off" />
					</label>
				</div>
			{:else}
				<h2 bind:this={heading} class="sheet__question" tabindex="-1">Check your details</h2>
				<dl class="sheet__review">
					{#each reviewRows as row (row.step)}
						<div class="sheet__review-row">
							<dt class="sheet__review-label">{row.label}</dt>
							<dd class="sheet__review-value">
								{#each row.values as value, index (index)}
									<span>{value}</span>
								{/each}
							</dd>
							<button
								class="sheet__edit m3-layer"
								type="button"
								aria-label="Edit {row.label.toLowerCase()}"
								onclick={() => goTo(row.step)}
							>
								Edit
							</button>
						</div>
					{/each}
				</dl>
				{#each Object.values(visibleErrors) as message (message)}
					<p class="sheet__error" role="alert"><Icon icon={iconError} size={16} />{message}</p>
				{/each}
				{#if status === 'failed'}
					<p class="sheet__failure" role="alert">
						<Icon icon={iconError} size={20} />We couldn't send your request. Call {site.phone
							.display} or try again.
					</p>
				{/if}
			{/if}
		</div>

		<footer class="sheet__actions">
			<Button variant="filled" size="m" disabled={isSending}>
				{#if isDone}
					Done
				{:else if step === 'review'}
					{isSending ? 'Sending…' : 'Send request'}
				{:else}
					Next
				{/if}
			</Button>
		</footer>
	</form>
</dialog>

<style lang="scss">
	/* A full-screen sheet on phones; a centered panel in a wide window. */
	.sheet {
		width: 100dvw;
		max-width: none;
		height: 100dvh;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		background-color: var(--m3c-surface);
		color: var(--m3c-on-surface);
		overscroll-behavior: contain;

		--m3v-background: var(--m3c-surface);

		&[open] {
			display: flex;
			flex-direction: column;
			animation: sheet-enter 300ms var(--m3-timing-function-emphasized-decel);

			@media (prefers-reduced-motion: reduce) {
				animation: none;
			}
		}

		&::backdrop {
			background-color: rgb(0 0 0 / 40%);
		}

		@include respond-to(md) {
			width: 32rem;
			height: auto;

			/* Tall enough for the longest step, so the panel keeps its size from one step to the next. */
			min-height: min(38rem, 90dvh);
			max-height: 90dvh;
			margin: auto;
			border-radius: var(--m3-shape-extra-large);
		}
	}

	/* The page behind the sheet must not scroll. */
	:global(html:has(.sheet[open])) {
		overflow: hidden;
	}

	.sheet__bar {
		display: grid;
		grid-template-columns: auto 1fr auto;
		gap: $space-2;
		align-items: center;
		min-height: $app-bar-height;
		padding-inline: $space-2 $space-4;
	}

	.sheet__nav {
		position: relative;
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		padding: 0;
		border: 0;
		border-radius: var(--m3-shape-full);
		background: none;
		color: inherit;
		cursor: pointer;

		&:disabled {
			opacity: 0.38;
			cursor: default;
		}
	}

	.sheet__title {
		@include type(title-medium-emphasized);

		margin: 0;
	}

	.sheet__count {
		@include type(label-large);

		margin: 0;
		color: var(--m3c-on-surface-variant);
	}

	.sheet__progress {
		flex-shrink: 0;
		width: 100%;
		height: 4px;
		border: 0;
		background-color: var(--m3c-surface-container-highest);
		accent-color: var(--m3c-primary);
		appearance: none;

		&::-webkit-progress-bar {
			background-color: var(--m3c-surface-container-highest);
		}

		&::-webkit-progress-value {
			background-color: var(--m3c-primary);
		}

		&::-moz-progress-bar {
			background-color: var(--m3c-primary);
		}
	}

	.sheet__form {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-height: 0;
	}

	.sheet__body {
		display: grid;
		flex: 1;
		gap: $space-4;
		align-content: start;
		padding: $space-6 $space-4;
		overflow-y: auto;
		overscroll-behavior: contain;
	}

	.sheet__choices {
		display: grid;
		gap: $space-2;
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}

	.sheet__legend {
		margin-block-end: $space-4;
		padding: 0;
	}

	.sheet__question {
		@include type(headline-small);

		margin: 0;

		/* Focused by script so screen readers announce each step; it is not a control, so no ring. */
		outline: none;
	}

	.sheet__choice {
		@include type(body-large);

		position: relative;
		display: flex;
		gap: $space-4;
		align-items: center;
		min-height: 56px;
		padding: $space-2 $space-4;
		border: 1px solid var(--m3c-outline-variant);
		border-radius: var(--m3-shape-large);
		cursor: pointer;

		&:has(:checked) {
			border-color: var(--m3c-primary);
			background-color: var(--m3c-secondary-container);
			color: var(--m3c-on-secondary-container);
		}

		&:has(:focus-visible) {
			@include focus-ring;
		}
	}

	.sheet__radio {
		width: 20px;
		height: 20px;
		margin: 0;
		accent-color: var(--m3c-primary);
		outline: none;
	}

	.sheet__fields {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: $space-4;
	}

	.sheet__field {
		display: grid;
		gap: $space-1;
	}

	.sheet__hint {
		@include type(body-medium);

		margin: 0;
		color: var(--m3c-on-surface-variant);
	}

	.sheet__field .sheet__hint {
		padding-inline: $space-4;
	}

	.sheet__error {
		@include type(body-small);

		display: flex;
		gap: $space-1;
		align-items: center;
		margin: 0;
		padding-inline: $space-4;
		color: var(--m3c-error);
	}

	.sheet__honeypot {
		@include visually-hidden;
	}

	.sheet__urgent {
		display: grid;
		gap: $space-4;
		justify-items: start;
		padding: $space-4;
		border-radius: var(--m3-shape-large);
		background-color: var(--m3c-tertiary-container-subtle);
		color: var(--m3c-on-tertiary-container-subtle);
	}

	.sheet__text {
		@include type(body-large);

		margin: 0;
	}

	.sheet__review {
		@include card;

		margin: 0;
		overflow: hidden;
	}

	.sheet__review-row {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0 $space-4;
		align-items: center;
		padding: $space-2 $space-2 $space-2 $space-4;

		& + & {
			border-top: 1px solid var(--m3c-outline-variant);
		}
	}

	.sheet__review-label {
		@include type(label-large);

		color: var(--m3c-on-surface-variant);
	}

	.sheet__review-value {
		@include type(body-large);

		display: grid;
		grid-column: 1;
		margin: 0;
		overflow-wrap: anywhere;
	}

	.sheet__edit {
		@include type(label-large);

		position: relative;
		grid-row: 1 / span 2;
		grid-column: 2;
		min-width: 48px;
		min-height: 48px;
		padding-inline: $space-4;
		border: 0;
		border-radius: var(--m3-shape-full);
		background: none;
		color: var(--m3c-primary);
		cursor: pointer;
	}

	.sheet__failure {
		@include type(body-medium);

		display: flex;
		gap: $space-2;
		align-items: center;
		margin: 0;
		padding: $space-4;
		border-radius: var(--m3-shape-medium);
		background-color: var(--m3c-error-container);
		color: var(--m3c-on-error-container);
	}

	.sheet__done-icon {
		display: grid;
		justify-items: start;
		color: var(--m3c-primary);
	}

	.sheet__note {
		@include type(body-medium);

		margin: 0;
		padding: $space-2 $space-4;
		border-radius: var(--m3-shape-small);
		background-color: var(--m3c-secondary-container);
		color: var(--m3c-on-secondary-container);
	}

	.sheet__subtitle {
		@include type(title-medium-emphasized);

		margin: $space-4 0 0;
	}

	.sheet__next-steps {
		display: grid;
		gap: $space-4;
		margin: 0;
		padding-inline-start: $space-6;
	}

	.sheet__next-step {
		padding-inline-start: $space-1;
	}

	.sheet__next-title {
		@include type(title-medium-emphasized);

		display: block;
	}

	.sheet__next-text {
		@include type(body-medium);

		color: var(--m3c-on-surface-variant);
	}

	.sheet__actions {
		@include cta-colors;

		display: grid;
		padding: $space-2 $space-4 calc($space-2 + $safe-area-bottom);
		background-color: var(--m3c-surface-container);
	}

	@keyframes sheet-enter {
		from {
			opacity: 0;
			transform: translateY(10%);
		}
	}
</style>
