<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { copy, LANGUAGE_OPTIONS } from '../copy';
	import type { PickContext } from '../mood';
	import Icon from './Icon.svelte';

	type Zone = 'cozy' | 'heavy' | 'hyped' | 'tense';
	type ProviderKey = keyof typeof copy.contextStrip.providers;
	let {
		context = $bindable<PickContext>({
			time: 'medium', company: 'solo', intent: 'match', type: 'either', languages: []
		}),
		skipFamous = $bindable(false),
		region = $bindable(''),
		providerIds = $bindable<number[]>([]),
		zone = 'cozy',
		onClose,
		onSubmit
	}: {
		context?: PickContext;
		skipFamous?: boolean;
		region?: string;
		providerIds?: number[];
		zone?: Zone;
		onClose?: () => void;
		onSubmit?: () => void;
	} = $props();

	let providersOpen = $state(false);
	let closeButton: HTMLButtonElement;
	let disclosureButton: HTMLButtonElement;
	const timeOptions = ['short', 'medium', 'long'] as const;
	const companyOptions = ['solo', 'partner', 'friends', 'family'] as const;
	const languageOptions = ['hi', 'ta', 'te', 'ml', 'kn', 'en'] as const;
	const regions = Object.entries(copy.contextStrip.regions);
	let previousRegion = '';
	let initializedRegion = false;
	const providers: { key: ProviderKey; id: number }[] = [
		{ key: 'netflix', id: 8 }, { key: 'prime', id: 9 }, { key: 'disney', id: 337 },
		{ key: 'hulu', id: 15 }, { key: 'max', id: 1899 }, { key: 'apple', id: 350 },
		{ key: 'paramount', id: 531 }, { key: 'peacock', id: 386 }, { key: 'crunchyroll', id: 283 },
		{ key: 'youtube', id: 192 }, { key: 'tubi', id: 73 }, { key: 'appleStore', id: 2 }
	];

	$effect(() => {
		const selectedRegion = region.toUpperCase();
		if (!initializedRegion) {
			initializedRegion = true;
			previousRegion = selectedRegion;
			if (selectedRegion === 'IN' && context.languages.length === 0) context = { ...context, languages: ['hi', 'en'] };
			return;
		}
		if (selectedRegion === previousRegion) return;
		previousRegion = selectedRegion;
		if (selectedRegion === 'IN' && context.languages.length === 0) context = { ...context, languages: ['hi', 'en'] };
		else if (selectedRegion !== 'IN' && sameLanguages(context.languages, ['hi', 'en'])) context = { ...context, languages: [] };
	});

	onMount(() => closeButton.focus());
	function choose<K extends keyof PickContext>(key: K, value: PickContext[K]) { context = { ...context, [key]: value }; }
	function toggleLanguage(language: string) {
		const languages = context.languages.includes(language) ? context.languages.filter((selected) => selected !== language) : [...context.languages, language];
		context = { ...context, languages };
	}
	function sameLanguages(first: readonly string[], second: readonly string[]) { return first.length === second.length && first.every((language) => second.includes(language)); }
	function toggleProvider(id: number) { providerIds = providerIds.includes(id) ? providerIds.filter((providerId) => providerId !== id) : [...providerIds, id]; }
	async function toggleProviders() { providersOpen = !providersOpen; if (!providersOpen) { await tick(); disclosureButton.focus(); } }
	function handleEscape(event: KeyboardEvent) {
		if (event.key !== 'Escape') return;
		event.preventDefault();
		if (providersOpen) { void toggleProviders(); return; }
		onClose?.();
	}
</script>

<svelte:window onkeydown={handleEscape} />
<div class="sheet-backdrop" aria-hidden="true">
	<button class="backdrop-dismiss" type="button" tabindex="-1" onclick={onClose} aria-label={copy.contextStrip.closeOptions}></button>
</div>
<div class={`sheet zone-${zone}`} role="dialog" aria-modal="true" aria-labelledby="context-title">
	<div class="handle" aria-hidden="true"></div>
	<header>
		<div class="header-copy">
			<span class="header-icon"><Icon name="Sliders" size={18} /></span>
			<p id="context-title" class="eyebrow">{copy.contextStrip.title}</p>
			<span class="optional">{copy.contextStrip.optionalShort}</span>
		</div>
		<button bind:this={closeButton} class="close" type="button" aria-label={copy.contextStrip.closeOptions} onclick={onClose}>
			<Icon name="Close" size={22} />
		</button>
	</header>

	<div class="fields">
		<div class="field">
			<div class="field-label"><Icon name="Timer" size={17} /><h2>{copy.contextStrip.timeHint}</h2></div>
			<div class="segments" role="group" aria-label={copy.contextStrip.time}>
				{#each timeOptions as option}
					<button type="button" class:active={context.time === option} aria-pressed={context.time === option} onclick={() => choose('time', option)}>
						{#if context.time === option}<Icon name="Check" size={15} />{/if}{copy.contextStrip.timeOptions[option]}
					</button>
				{/each}
			</div>
		</div>

		<div class="field">
			<div class="field-label"><Icon name="Users" size={17} /><h2>{copy.contextStrip.companyHint}</h2></div>
			<div class="segments" role="group" aria-label={copy.contextStrip.company}>
				{#each companyOptions as option}
					<button type="button" class:active={context.company === option} aria-pressed={context.company === option} onclick={() => choose('company', option)}>
						{#if context.company === option}<Icon name="Check" size={15} />{/if}{copy.contextStrip.companyOptions[option]}
					</button>
				{/each}
			</div>
		</div>

		<div class="field">
			<div class="field-label"><Icon name="Translate" size={17} /><h2>{copy.contextStrip.language}</h2></div>
			<div class="segments languages" role="group" aria-label={copy.contextStrip.language}>
				<button type="button" class:active={context.languages.length === 0} aria-pressed={context.languages.length === 0} onclick={() => choose('languages', [])}>
					{#if context.languages.length === 0}<Icon name="Check" size={15} />{/if}{copy.contextStrip.anyLanguage}
				</button>
				{#each languageOptions as code}
					<button type="button" class:active={context.languages.includes(code)} aria-pressed={context.languages.includes(code)} onclick={() => toggleLanguage(code)}>
						{#if context.languages.includes(code)}<Icon name="Check" size={15} />{/if}{LANGUAGE_OPTIONS[code]}
					</button>
				{/each}
			</div>
		</div>

		<div class="switches">
			<label class="switch-row">
				<span class="switch-copy">
					<span class="switch-title">{copy.contextStrip.intentOptions.lift}</span>
					<small><Icon name="Info" size={15} />{copy.contextStrip.cheerHint}</small>
				</span>
				<input type="checkbox" role="switch" checked={context.intent === 'lift'} onchange={() => choose('intent', context.intent === 'lift' ? 'match' : 'lift')} />
				<span class="switch" aria-hidden="true"></span>
			</label>
			<label class="switch-row">
				<span class="switch-copy">
					<span class="switch-title">{copy.contextStrip.skipFamous}</span>
					<small><Icon name="Info" size={15} />{copy.contextStrip.skipHint}</small>
				</span>
				<input type="checkbox" role="switch" bind:checked={skipFamous} />
				<span class="switch" aria-hidden="true"></span>
			</label>
		</div>

		<div class="platforms">
			<button bind:this={disclosureButton} class="disclosure" type="button" aria-expanded={providersOpen} onclick={toggleProviders}>
				<span class="disclosure-left"><Icon name="Television" size={19} />{copy.contextStrip.where}<span class="disclosure-meta">{providerIds.length ? `${providerIds.length} selected` : 'Optional'}</span></span>
				<Icon name={providersOpen ? 'CaretUp' : 'CaretDown'} size={20} />
			</button>
			{#if providersOpen}
				<div class="provider-panel" role="region" aria-label={copy.contextStrip.where}>
					<label class="region">
						<span>{copy.contextStrip.region}</span>
						<select bind:value={region}>
							<option value="">{copy.contextStrip.autoRegion}</option>
							{#each regions as [code, name]}<option value={code}>{name}</option>{/each}
						</select>
					</label>
					<div class="provider-grid" role="group" aria-label={copy.contextStrip.where}>
						{#each providers as provider}
							{@const info = copy.contextStrip.providers[provider.key]}
							<button class="provider" class:selected={providerIds.includes(provider.id)} type="button" aria-label={info.name} aria-pressed={providerIds.includes(provider.id)} title={info.name} onclick={() => toggleProvider(provider.id)}>
								<span class="provider-mark">{info.mark}</span>
								<span class="provider-name">{info.name}</span>
							</button>
						{/each}
					</div>
					<p class="hint">{providerIds.length ? `${providerIds.length} ${copy.contextStrip.selectedPlatforms}` : copy.contextStrip.anyPlatform}</p>
				</div>
			{/if}
		</div>
	</div>

	<div class="sheet-actions">
		<button class="submit" type="button" onclick={onSubmit}><span>{copy.contextStrip.find}</span><Icon name="ArrowLeft" size={18} /></button>
	</div>
</div>

<style>
	.sheet-backdrop {
		position: fixed; inset: 0; z-index: 60;
		background: rgba(10, 10, 10, 0.28);
		backdrop-filter: blur(4px);
	}
	.backdrop-dismiss { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; background: transparent; cursor: default; }
	.sheet {
		position: fixed; z-index: 61; right: 0; bottom: 0; left: 0;
		display: flex; width: min(100%, 46rem); height: min(88dvh, 50rem); max-height: min(88dvh, 50rem);
		flex-direction: column; margin-inline: auto;
		padding: 0.6rem clamp(1rem, 4vw, 1.5rem) max(0.75rem, env(safe-area-inset-bottom));
		border: 1px solid var(--border);
		border-bottom: 0;
		border-radius: 20px 20px 0 0;
		background: var(--surface);
		color: var(--surface-ink);
		box-shadow: 0 -20px 60px rgba(0,0,0,0.35);
		animation: sheet-up 320ms var(--ease-enter) both;
		overflow: hidden;
	}
	@keyframes sheet-up { from { transform: translateY(24px); opacity: 0.96; } to { transform: translateY(0); opacity: 1; } }
	.handle { width: 3rem; height: 4px; flex: 0 0 auto; align-self: center; margin: 0.2rem 0 0.9rem; border-radius: 999px; background: color-mix(in srgb, var(--surface-ink) 18%, transparent); }
	header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding-bottom: 0.8rem; border-bottom: 1px solid color-mix(in srgb, var(--surface-ink) 10%, transparent); }
	.header-copy { display: flex; align-items: center; gap: 0.55rem; min-width: 0; }
	.header-icon { display: grid; width: 2rem; height: 2rem; flex: 0 0 auto; place-items: center; border-radius: 10px; background: color-mix(in srgb, var(--accent) 14%, transparent); color: var(--accent); }
	.eyebrow { color: var(--surface-ink); font: 700 0.74rem/1.2 var(--font-ui); letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; }
	.optional { color: color-mix(in srgb, var(--surface-ink) 62%, transparent); font-size: var(--text-xs); white-space: nowrap; }
	.close {
		display: grid; width: 40px; height: 40px; flex: 0 0 auto; place-items: center;
		border: 1px solid color-mix(in srgb, var(--surface-ink) 14%, transparent); border-radius: 50%;
		background: transparent; color: var(--surface-ink); cursor: pointer;
	}
	.close:hover { background: color-mix(in srgb, var(--surface-ink) 6%, transparent); }
	.fields { display: grid; gap: 1rem; overflow-y: auto; padding: 1rem 0; min-height: 0; }
	.field { display: grid; gap: 0.55rem; }
	.field-label { display: flex; align-items: center; gap: 0.5rem; color: color-mix(in srgb, var(--surface-ink) 72%, transparent); }
	h2 { font: 700 var(--text-xs)/1.2 var(--font-ui); letter-spacing: 0.06em; text-transform: uppercase; }
	.segments { display: flex; flex-wrap: wrap; gap: 0.5rem; }
	.segments button {
		min-height: 38px; padding: 0.5rem 0.8rem;
		border: 1px solid color-mix(in srgb, var(--surface-ink) 14%, transparent); border-radius: var(--radius-pill);
		background: color-mix(in srgb, var(--surface-ink) 3%, transparent); color: var(--surface-ink);
		font: 600 0.8rem/1.1 var(--font-ui); cursor: pointer;
		display: inline-flex; align-items: center; justify-content: center; gap: 0.35rem;
		transition: background-color var(--duration-fast) ease, border-color var(--duration-fast) ease, transform var(--duration-fast) ease;
	}
	.segments button:hover { transform: translateY(-1px); border-color: color-mix(in srgb, var(--surface-ink) 28%, transparent); }
	.segments button.active { background: var(--bg); color: var(--fg); border-color: var(--bg); box-shadow: 0 8px 20px rgba(0,0,0,0.1); }
	.languages { display: grid; grid-template-columns: repeat(auto-fit, minmax(110px, 1fr)); }
	.languages button { justify-content: flex-start; }
	.switches { display: grid; gap: 0.25rem; padding: 0.25rem 0; border-top: 1px solid color-mix(in srgb, var(--surface-ink) 10%, transparent); border-bottom: 1px solid color-mix(in srgb, var(--surface-ink) 10%, transparent); }
	.switch-row { position: relative; display: flex; min-height: 56px; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.45rem 0; color: var(--surface-ink); cursor: pointer; }
	.switch-copy { display: grid; gap: 0.25rem; }
	.switch-title { font-size: var(--text-sm); font-weight: 700; }
	.switch-row small { display: flex; align-items: center; gap: 0.4rem; color: color-mix(in srgb, var(--surface-ink) 66%, transparent); font-size: var(--text-xs); line-height: 1.35; }
	.switch-row input { position: absolute; width: 1px; height: 1px; opacity: 0; }
	.switch { position: relative; width: 2.7rem; height: 1.55rem; flex: 0 0 auto; border: 1px solid color-mix(in srgb, var(--surface-ink) 24%, transparent); border-radius: 999px; background: color-mix(in srgb, var(--surface-ink) 8%, transparent); transition: background-color var(--duration-fast) ease; }
	.switch::after { position: absolute; top: 2px; left: 2px; width: 1.05rem; height: 1.05rem; border-radius: 50%; background: var(--surface); box-shadow: 0 1px 3px rgba(0,0,0,0.25); content: ''; transition: transform var(--duration-fast) var(--ease-standard); }
	.switch-row input:checked + .switch { background: var(--bg); border-color: var(--bg); }
	.switch-row input:checked + .switch::after { background: var(--fg); transform: translateX(1.1rem); }
	.switch-row input:focus-visible + .switch { outline: 2px solid var(--bg); outline-offset: 3px; }
	.platforms { padding-top: 0.25rem; }
	.disclosure { display: flex; width: 100%; min-height: 44px; align-items: center; justify-content: space-between; gap: 1rem; padding: 0.25rem 0; border: 0; background: none; color: var(--surface-ink); font: 700 0.84rem var(--font-ui); cursor: pointer; }
	.disclosure-left { display: inline-flex; align-items: center; gap: 0.6rem; }
	.disclosure-meta { margin-left: 0.25rem; padding: 0.2rem 0.55rem; border-radius: 999px; background: color-mix(in srgb, var(--surface-ink) 7%, transparent); color: color-mix(in srgb, var(--surface-ink) 68%, transparent); font-size: 11px; font-weight: 700; }
	.provider-panel { display: grid; gap: 0.9rem; padding: 0.75rem 0 0.25rem; }
	.region { display: flex; align-items: center; justify-content: space-between; gap: 1rem; font-size: var(--text-sm); font-weight: 600; }
	select { min-width: 12rem; min-height: 40px; padding: 0.5rem 0.75rem; border: 1px solid color-mix(in srgb, var(--surface-ink) 16%, transparent); border-radius: 10px; background: var(--surface-2); color: var(--surface-ink); font: 500 0.84rem var(--font-ui); }
	.provider-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 0.6rem; }
	.provider { display: flex; align-items: center; gap: 0.6rem; min-height: 44px; padding: 0.55rem 0.7rem; border: 1px solid color-mix(in srgb, var(--surface-ink) 12%, transparent); border-radius: 12px; background: color-mix(in srgb, var(--surface-ink) 2%, transparent); color: var(--surface-ink); cursor: pointer; text-align: left; min-width: 0; }
	.provider:hover { border-color: color-mix(in srgb, var(--surface-ink) 28%, transparent); }
	.provider.selected { background: var(--bg); color: var(--fg); border-color: var(--bg); box-shadow: 0 8px 18px rgba(0,0,0,0.1); }
	.provider-mark { width: 1.75rem; height: 1.75rem; display: grid; place-items: center; flex: 0 0 auto; border-radius: 0.55rem; background: color-mix(in srgb, currentColor 10%, transparent); font: 800 0.62rem var(--font-ui); }
	.provider-name { font-size: 0.76rem; font-weight: 600; line-height: 1.2; overflow-wrap: anywhere; }
	.hint { color: color-mix(in srgb, var(--surface-ink) 66%, transparent); font-size: var(--text-xs); }
	.sheet-actions { margin-top: auto; padding-top: 0.75rem; border-top: 1px solid color-mix(in srgb, var(--surface-ink) 10%, transparent); background: linear-gradient(to top, color-mix(in srgb, var(--surface) 100%, transparent) 75%, transparent); }
	.submit {
		width: 100%; min-height: 46px; display: inline-flex; align-items: center; justify-content: center; gap: 0.55rem;
		padding: 0.75rem 1rem; border: 0; border-radius: var(--radius-pill);
		background: var(--bg); color: var(--fg); font: 700 0.95rem var(--font-ui); cursor: pointer;
		box-shadow: 0 8px 22px rgba(0,0,0,0.12);
	}
	.submit :global(svg) { transform: rotate(180deg); }
	.submit:hover { transform: translateY(-1px); }
	@media (max-width: 640px) {
		.sheet { height: min(94dvh, 60rem); border-radius: 24px 24px 0 0; }
		.languages { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.provider-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.region { flex-direction: column; align-items: flex-start; }
		select { width: 100%; }
	}
	@media (prefers-reduced-motion: reduce) {
		.sheet { animation: none; }
		.segments button:hover, .submit:hover { transform: none; }
		.switch::after { transition: none; }
	}
</style>
