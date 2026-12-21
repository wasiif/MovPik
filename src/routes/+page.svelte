<script lang="ts">
	import { tick } from 'svelte';
	import { untrack } from 'svelte';
	import { copy, easterEggFor, errorFor, MOOD_BACKGROUNDS, notTonightResponse, reasonFor, seenItResponse, type ErrorKind, type PaletteMood } from '../lib/copy';
	import AppHeader from '../lib/components/AppHeader.svelte';
	import ContextStrip from '../lib/components/ContextStrip.svelte';
	import MoodPicker from '../lib/components/MoodPicker.svelte';
	import Reveal from '../lib/components/Reveal.svelte';
	import Icon from '../lib/components/Icon.svelte';
	import SiteFooter from '../lib/components/SiteFooter.svelte';
	import { getZoneWeights, type Mood, type MoodName, type PickContext } from '../lib/mood';
	import type { TitleDetails } from '../lib/types';
	import type { PageProps } from './$types';

	type Zone = 'cozy' | 'heavy' | 'hyped' | 'tense';
	type Stage = 'mood' | 'context' | 'loading' | 'reveal' | 'empty' | 'error';
	type PickResponse = { hero?: TitleDetails; backups?: TitleDetails[]; empty?: boolean; widened?: boolean; };

	let { data }: PageProps = $props();
	const initialRegion = untrack(() => data.initialRegion);
	const initialContext: PickContext = { time: 'medium', company: 'solo', intent: 'match', type: 'either', languages: initialRegion === 'IN' ? ['hi', 'en'] : [] };
	let stage = $state<Stage>('mood');
	let mood = $state<Mood>({ primary: 'heavy' });
	let context = $state<PickContext>({ ...initialContext });
	let skipFamous = $state(false);
	let region = $state(initialRegion);
	let providerIds = $state<number[]>([]);
	let excludeIds = $state<number[]>([]);
	let shownIds = $state<number[]>([]);
	let current = $state<TitleDetails | null>(null);
	let backups = $state<TitleDetails[]>([]);
	let widened = $state(false);
	let memoryNote = $state(false);
	let actionToast = $state('');
	let actionToastFocus = $state<'seen' | 'not-tonight'>('seen');
	let easterEgg = $state('');
	let errorMessage = $state('');
	let offline = $state(false);
	let creditsMode = $state(false);
	let loadingIndex = $state(0);
	let loadingTimer: ReturnType<typeof setInterval> | undefined;
	const filmFrames = Array.from({ length: 8 }, (_, index) => index);
	let requestPending = false;
	let themeMood = $state<PaletteMood>('heavy');
	let activeZone = $derived(dominantZone(mood));
	let reason = $state('');

	$effect(() => { document.documentElement.dataset.mood = themeMood; });
	function enableCreditsMode() { creditsMode = true; }
	function surpriseMe(requestedMood?: MoodName) {
		const pick = <T>(options: readonly T[]) => options[Math.floor(Math.random() * options.length)];
		const selectedMood = requestedMood ?? pick(Object.keys(copy.moodPicker.choices) as MoodName[]);
		mood = { primary: selectedMood }; themeMood = selectedMood;
		context = { time: pick(['short', 'medium', 'long', 'series']), company: pick(['solo', 'partner', 'friends', 'family']), intent: pick(['match', 'lift']), type: pick(['movie', 'tv', 'either']), languages: pick([[], ['hi', 'en'], ['ta'], ['te'], ['ml'], ['kn'], ['en']]) };
		skipFamous = Math.random() < 0.5;
		void findPicks();
	}
	function updateWithTransition(update: () => void) {
		if (!matchMedia('(prefers-reduced-motion: reduce)').matches && typeof document.startViewTransition === 'function') {
			const transition = document.startViewTransition(update);
			void transition.finished.catch((error: unknown) => { if (!(error instanceof DOMException && error.name === 'AbortError')) console.error('Pick transition failed', error); });
		} else { update(); }
	}
	function revealPick(title: TitleDetails, updateBatch?: () => void) {
		updateWithTransition(() => { updateBatch?.(); setCurrent(title); markShown(title); stage = 'reveal'; });
		if (typeof navigator !== 'undefined' && (navigator.userActivation?.hasBeenActive ?? true) && typeof navigator.vibrate === 'function') navigator.vibrate([10, 40, 20]);
	}
	async function closeContext() { stage = 'mood'; await tick(); document.querySelector<HTMLButtonElement>(`button[data-mood="${mood.primary}"]`)?.focus(); }
	async function goHome() {
		stage = 'mood';
		mood = { primary: 'heavy' }; themeMood = 'heavy';
		context = { ...initialContext }; skipFamous = false; region = initialRegion; providerIds = [];
		current = null; backups = []; excludeIds = []; shownIds = [];
		widened = false; memoryNote = false; actionToast = ''; easterEgg = ''; errorMessage = ''; creditsMode = false;
		await tick();
		window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
	}
	async function findPicks() {
		if (requestPending) return;
		requestPending = true; offline = false; stage = 'loading'; actionToast = ''; loadingIndex = 0;
		if (loadingTimer) clearInterval(loadingTimer);
		loadingTimer = setInterval(() => { loadingIndex = (loadingIndex + 1) % copy.loading.length; }, 2200);
		let failureKind: ErrorKind = 'network';
		const controller = new AbortController();
		const requestTimeout = setTimeout(() => controller.abort(), 45_000);
		try {
			const response = await fetch('/api/pick', { method: 'POST', headers: { 'content-type': 'application/json' }, signal: controller.signal, body: JSON.stringify({ mood, context, excludeIds: [...new Set([...excludeIds, ...shownIds])], skipFamous, ...(region ? { region } : {}), providerIds }) });
			if (!response.ok) { failureKind = response.status === 429 ? 'rateLimit' : response.status === 400 ? 'badInput' : 'api'; throw new Error(); }
			failureKind = 'api';
			const result: unknown = await response.json();
			if (!isPickResponse(result)) throw new Error();
			if (result.empty || !result.hero) { current = null; backups = []; stage = 'empty'; return; }
			revealPick(result.hero, () => { backups = result.backups ?? []; widened = result.widened ?? false; });
		} catch { offline = typeof navigator !== 'undefined' && !navigator.onLine; errorMessage = errorFor(failureKind); stage = 'error'; }
		finally { if (loadingTimer) clearInterval(loadingTimer); loadingTimer = undefined; clearTimeout(requestTimeout); requestPending = false; }
	}
	function advance(action: 'another' | 'seen' | 'skip') {
		if (!current) return;
		if (action !== 'another') { excludeIds = [...new Set([...excludeIds, current.id])]; memoryNote = true; actionToast = action === 'seen' ? seenItResponse() : notTonightResponse(); actionToastFocus = action === 'seen' ? 'seen' : 'not-tonight'; } else { actionToast = ''; }
		const next = backups.shift();
		if (next) revealPick(next); else void findPicks();
	}
	function setCurrent(title: TitleDetails) { current = title; reason = reasonFor(title, activeZone); easterEgg = easterEggFor(title) ?? ''; }
	function markShown(title: TitleDetails) { if (!shownIds.includes(title.id)) shownIds = [...shownIds, title.id]; }
	function dominantZone(position: Mood): Zone { const zones = getZoneWeights(position); const ranked = Object.entries(zones) as [Zone, number][]; return ranked.sort((a, b) => b[1] - a[1])[0][0]; }
	function isPickResponse(value: unknown): value is PickResponse {
		if (!isRecord(value)) return false;
		if (value.empty === true) return true;
		return isTitleDetails(value.hero) && (value.backups === undefined || Array.isArray(value.backups) && value.backups.every(isTitleDetails)) && (value.widened === undefined || typeof value.widened === 'boolean');
	}
	function isTitleDetails(value: unknown): value is TitleDetails {
		return isRecord(value) && Number.isSafeInteger(value.id) && (value.mediaType === 'movie' || value.mediaType === 'tv') && typeof value.title === 'string' && typeof value.originalLanguage === 'string' && Array.isArray(value.genres) && value.genres.every((genre) => typeof genre === 'string') && (typeof value.year === 'string' || value.year === null) && (typeof value.runtime === 'number' || value.runtime === null) && (typeof value.episodeRuntime === 'number' || value.episodeRuntime === null) && (typeof value.seasons === 'number' || value.seasons === null) && typeof value.rating === 'number' && typeof value.voteCount === 'number' && Array.isArray(value.providers);
	}
	function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
</script>

<svelte:head>
	<title>{copy.pageTitles[themeMood]}</title>
	<meta name="theme-color" content={MOOD_BACKGROUNDS[themeMood]} />
</svelte:head>

<div class="app-shell" data-stage={stage}>
	<AppHeader onHome={goHome} />
	{#if stage === 'mood'}
		<MoodPicker bind:mood onThemeChange={(nextMood) => themeMood = nextMood} onContinue={() => stage = 'context'} onSurprise={surpriseMe} />
	{:else if stage === 'context'}
		<MoodPicker bind:mood onThemeChange={(nextMood) => themeMood = nextMood} onContinue={() => stage = 'context'} onSurprise={surpriseMe} />
		<ContextStrip bind:context bind:skipFamous bind:region bind:providerIds zone={activeZone} onClose={closeContext} onSubmit={findPicks} />
		<button class="back-fab" type="button" onclick={closeContext}><Icon name="ArrowLeft" size={16} /><span>{copy.flow.back}</span></button>
	{:else if stage === 'loading'}
		<main class="state-screen loading-screen" aria-live="polite">
			<div class="state-card loading-card">
				<p class="eyebrow"><span class="dot"></span>{copy.moodPicker.choices[themeMood].label} mood</p>
				<h1>Finding your pick</h1>
				<p class="loading-label">{copy.loading[loadingIndex]}</p>
				<div class="skeleton" aria-hidden="true">
					<div class="sk-poster"></div>
					<div class="sk-lines">
						<div class="sk-line sk-title"></div>
						<div class="sk-line"></div>
						<div class="sk-line short"></div>
						<div class="sk-chips"><span></span><span></span><span></span></div>
					</div>
				</div>
				<div class="film-strip" aria-hidden="true">
					<div class="film-track">
						<div class="film-run">{#each filmFrames as frame}<span class="film-frame" data-frame={frame}></span>{/each}</div>
						<div class="film-run" aria-hidden="true">{#each filmFrames as frame}<span class="film-frame" data-frame={frame}></span>{/each}</div>
					</div>
				</div>
			</div>
			<SiteFooter />
		</main>
	{:else if stage === 'reveal' && current}
		{#key current.id}
			<Reveal title={current} {reason} {widened} {memoryNote} {actionToast} toastAction={actionToastFocus} {easterEgg} {creditsMode} onCreditsMode={enableCreditsMode} onAnother={() => advance('another')} onSurprise={() => surpriseMe()} onSeen={() => advance('seen')} onNotTonight={() => advance('skip')} onDismissToast={() => actionToast = ''} />
		{/key}
	{:else if stage === 'empty'}
		<main class="state-screen" aria-live="polite">
			<div class="state-card">
				<div class="state-icon"><Icon name="Popcorn" size={30} weight="duotone" /></div>
				<p class="eyebrow">No match this time</p>
				<h1>Nothing fit those filters</h1>
				<p class="state-copy">{copy.reveal.emptyHint}</p>
				<div class="state-actions">
					<button class="btn-primary" type="button" onclick={() => stage = 'context'}><Icon name="Sliders" size={16} />{copy.reveal.tryAgain}</button>
				</div>
			</div>
			<SiteFooter />
		</main>
	{:else}
		<main class="state-screen">
			<div class="state-card">
				<div class="state-icon"><Icon name={offline ? 'WifiSlash' : 'Warning'} size={30} weight="duotone" /></div>
				<p class="eyebrow">{offline ? 'Offline' : 'Something went wrong'}</p>
				<h1>Couldn’t get a pick</h1>
				<p class="state-copy" role="alert">{errorMessage || copy.flow.failed}</p>
				<div class="state-actions">
					<button class="btn-primary" type="button" onclick={findPicks}><Icon name="ArrowsClockwise" size={16} />{copy.flow.retry}</button>
					<button class="btn-secondary" type="button" onclick={() => stage = 'context'}><Icon name="Sliders" size={16} />{copy.reveal.tryAgain}</button>
				</div>
			</div>
			<SiteFooter />
		</main>
	{/if}
</div>

<style>
	.app-shell { min-height: 100vh; }
	.back-fab { position: fixed; z-index: 40; top: calc(var(--header-height) + max(0.75rem, env(safe-area-inset-top))); right: max(0.9rem, env(safe-area-inset-right)); display: inline-flex; min-height: 40px; align-items: center; gap: 0.4rem; padding: 0.5rem 0.85rem; border: 1px solid var(--border-strong); border-radius: var(--radius-pill); background: color-mix(in srgb, var(--bg) 78%, transparent); color: var(--fg); font: 600 0.82rem var(--font-ui); cursor: pointer; backdrop-filter: blur(10px); box-shadow: var(--shadow-soft); }
	.back-fab:hover { background: color-mix(in srgb, var(--bg) 90%, transparent); }
	.state-screen { min-height: calc(100vh - var(--header-height)); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1.25rem; padding: max(1rem, env(safe-area-inset-top)) clamp(1rem, 4vw, 2rem) max(1rem, env(safe-area-inset-bottom)); }
	.state-card { width: min(100%, 42rem); display: grid; gap: 0.85rem; padding: clamp(1.1rem, 4vw, 1.75rem); border: 1px solid var(--border); border-radius: 24px; background: color-mix(in srgb, var(--bg) 72%, var(--accent-soft) 28%); box-shadow: var(--shadow-soft); }
	.loading-card { width: min(100%, 48rem); }
	.state-icon { width: 3rem; height: 3rem; display: grid; place-items: center; border-radius: 0.9rem; background: color-mix(in srgb, var(--fg) 8%, transparent); color: var(--fg); }
	.eyebrow { display: inline-flex; align-items: center; gap: 0.5rem; font: 700 0.72rem var(--font-ui); letter-spacing: 0.1em; text-transform: uppercase; color: var(--fg-muted); }
	.dot { width: 0.42rem; height: 0.42rem; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent) 16%, transparent); }
	.state-card h1 { font-size: clamp(1.8rem, 4.5vw, 3rem); line-height: 0.98; max-width: 14ch; }
	.state-copy, .loading-label { max-width: 34rem; font-size: 1rem; line-height: 1.55; color: var(--fg-muted); }
	.loading-label { min-height: 3em; color: var(--fg); font-size: 1.05rem; }
	.state-actions { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 0.25rem; }
	.btn-primary, .btn-secondary { display: inline-flex; min-height: 42px; align-items: center; justify-content: center; gap: 0.5rem; padding: 0.7rem 1rem; border-radius: var(--radius-pill); border: 1px solid transparent; font: 600 0.875rem var(--font-ui); cursor: pointer; transition: transform var(--duration-fast) ease, background-color var(--duration-fast) ease; }
	.btn-primary { background: var(--accent); color: var(--accent-ink); box-shadow: 0 8px 20px color-mix(in srgb, var(--accent) 20%, transparent); }
	.btn-secondary { background: transparent; color: var(--fg); border-color: var(--border-strong); }
	.btn-primary:hover, .btn-secondary:hover { transform: translateY(-1px); }
	.skeleton { display: grid; grid-template-columns: minmax(96px, 140px) minmax(0,1fr); gap: 1rem; align-items: center; padding: 0.5rem 0; }
	.sk-poster, .sk-line, .sk-chips span { background: linear-gradient(90deg, color-mix(in srgb, var(--fg) 7%, transparent), color-mix(in srgb, var(--fg) 14%, transparent), color-mix(in srgb, var(--fg) 7%, transparent)); background-size: 200% 100%; animation: shimmer 1.6s linear infinite; border-radius: 10px; }
	.sk-poster { aspect-ratio: 2/3; border-radius: 14px; }
	.sk-lines { display: grid; gap: 0.65rem; min-width: 0; }
	.sk-line { height: 0.8rem; width: 100%; }
	.sk-line.sk-title { height: 1.6rem; width: 72%; }
	.sk-line.short { width: 52%; }
	.sk-chips { display: flex; gap: 0.45rem; margin-top: 0.1rem; flex-wrap: wrap; }
	.sk-chips span { width: 4rem; height: 1.6rem; border-radius: var(--radius-pill); }
	.film-strip { overflow: hidden; padding-top: 0.25rem; mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); }
	.film-track { display: flex; width: max-content; animation: film-left 18s linear infinite; opacity: 0.45; }
	.film-run { display: flex; gap: 0.5rem; padding-inline: 0.25rem; }
	.film-frame { width: 3.5rem; height: 2.5rem; flex: none; border: 1px solid color-mix(in srgb, var(--fg) 24%, transparent); border-radius: 4px; background: color-mix(in srgb, var(--fg) 5%, transparent); }
	.state-screen :global(footer) { width: min(100%, 48rem); margin-top: auto; }
	@keyframes film-left { to { transform: translateX(-50%); } }
	@keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
	@media (max-width: 640px) {
		.skeleton { grid-template-columns: 84px minmax(0,1fr); gap: 0.8rem; }
		.sk-line.sk-title { height: 1.25rem; }
		.state-card h1 { max-width: none; }
	}
	@media (prefers-reduced-motion: reduce) {
		.film-track, .sk-poster, .sk-line, .sk-chips span { animation: none; }
		.btn-primary:hover, .btn-secondary:hover { transform: none; }
	}
</style>
