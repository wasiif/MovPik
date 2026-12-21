<script lang="ts">
	import { onMount } from 'svelte';
	import { copy, KONAMI_SEQUENCE, languageName } from '../copy';
	import type { TitleDetails } from '../types';
	import Icon from './Icon.svelte';
	import SiteFooter from './SiteFooter.svelte';

	let {
		title,
		reason,
		widened = false,
		memoryNote = false,
		actionToast = '',
		toastAction = 'seen',
		easterEgg = '',
		creditsMode = false,
		onAnother,
		onSurprise,
		onSeen,
		onNotTonight,
		onDismissToast,
		onCreditsMode
	}: {
		title: TitleDetails;
		reason: string;
		widened?: boolean;
		memoryNote?: boolean;
		actionToast?: string;
		toastAction?: 'seen' | 'not-tonight';
		easterEgg?: string;
		creditsMode?: boolean;
		onAnother: () => void;
		onSurprise: () => void;
		onSeen: () => void;
		onNotTonight: () => void;
		onDismissToast: () => void;
		onCreditsMode: () => void;
	} = $props();

	let trailerDialog = $state<HTMLDialogElement>();
	let trailerButton = $state<HTMLButtonElement>();
	let titleHeading: HTMLHeadingElement;
	let trailerOpen = $state(false);
	let saved = $state(false);
	let utilityToast = $state('');
	let toastOpener: HTMLElement | null = null;
	const pickedAt = Date.now();

	function openTrailer() { trailerOpen = true; trailerDialog?.showModal(); }
	function closeTrailer() { trailerOpen = false; trailerButton?.focus(); }
	function dismissToast() {
		const returnFocus = utilityToast ? toastOpener : document.querySelector<HTMLButtonElement>(`[data-action="${toastAction}"]`);
		onDismissToast(); utilityToast = ''; returnFocus?.focus();
	}
	function rememberToastOpener(event: MouseEvent) { if (event.currentTarget instanceof HTMLElement) toastOpener = event.currentTarget; }
	function handleEscape(event: KeyboardEvent) {
		if (trailerDialog?.open) return;
		if (event.key === 'Escape' && (actionToast || utilityToast)) dismissToast();
	}
	async function shareTitle(event: MouseEvent) {
		rememberToastOpener(event);
		if (navigator.share) {
			try { await navigator.share({ title: title.title, text: reason, url: location.href }); utilityToast = copy.footer.shared; return; }
			catch (error) { if (error instanceof DOMException && error.name === 'AbortError') return; }
		}
		try { await navigator.clipboard.writeText(`${title.title}: ${location.href}`); utilityToast = copy.reveal.shareCopied; }
		catch { utilityToast = copy.footer.actionError; }
	}
	async function copyTitle(event: MouseEvent) {
		rememberToastOpener(event);
		try { await navigator.clipboard.writeText(`${title.title}: ${location.href}`); utilityToast = copy.footer.copied; }
		catch { utilityToast = copy.footer.actionError; }
	}
	function toggleSaved(event: MouseEvent) { rememberToastOpener(event); saved = !saved; utilityToast = saved ? copy.reveal.saved : ''; }

	onMount(() => {
		titleHeading.focus({ preventScroll: true });
		let sequenceIndex = 0; let activated = false;
		const handleKeydown = (event: KeyboardEvent) => {
			const target = event.target;
			if (activated || event.key === 'Escape' || (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)))) return;
			const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
			if (key === KONAMI_SEQUENCE[sequenceIndex]) { sequenceIndex += 1; if (sequenceIndex === KONAMI_SEQUENCE.length) { activated = true; onCreditsMode(); } }
			else { sequenceIndex = key === KONAMI_SEQUENCE[0] ? 1 : 0; }
		};
		window.addEventListener('keydown', handleKeydown);
		return () => window.removeEventListener('keydown', handleKeydown);
	});

	const provider = $derived(title.providers[0]);
	const runtime = $derived(title.mediaType === 'tv' && title.episodeRuntime
		? copy.reveal.episodeMinutes.replace('{minutes}', String(title.episodeRuntime))
		: title.mediaType === 'movie' && title.runtime
			? copy.reveal.movieRuntimeLong.replace('{minutes}', String(title.runtime))
			: title.mediaType === 'tv' && title.seasons
				? title.seasons === 1 ? copy.reveal.oneSeason : copy.reveal.seasons.replace('{count}', String(title.seasons))
				: copy.reveal.runtimeUnknown);
	const languageRuntime = $derived(
		title.mediaType === 'tv' && title.episodeRuntime && title.seasons
			? copy.reveal.languageRuntimeWithSeasons.replace('{language}', languageName(title.originalLanguage)).replace('{runtime}', runtime).replace('{seasons}', title.seasons === 1 ? copy.reveal.oneSeason : copy.reveal.seasons.replace('{count}', String(title.seasons)))
			: copy.reveal.languageRuntime.replace('{language}', languageName(title.originalLanguage)).replace('{runtime}', runtime)
	);
	const runtimeMinutes = $derived(title.mediaType === 'tv' ? title.episodeRuntime : title.runtime);
	const endsAt = $derived(runtimeMinutes
		? (title.mediaType === 'tv' ? copy.reveal.endsAtEpisode : copy.reveal.endsAtMovie).replace('{time}', new Date(pickedAt + runtimeMinutes * 60_000).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }))
		: '');
	const typeLabel = $derived(title.mediaType === 'tv' ? 'Series' : 'Movie');
</script>

<svelte:window onkeydown={handleEscape} />
<main class="reveal" class:credits={creditsMode}>
	{#if title.backdropUrl || title.posterUrl}
		<div class="backdrop" aria-hidden="true">
			<img src={title.backdropUrl || title.posterUrl || ''} alt="" loading="eager" decoding="async" />
			<div class="backdrop-overlay"></div>
		</div>
	{/if}

	<div class="reveal-inner">
		<div class="topbar">
			<p class="eyebrow"><span class="dot"></span>Your pick</p>

		</div>

		<div class="ticket">
			<section class="ticket-main" class:no-poster={!title.posterUrl} aria-label={title.title}>
				{#if title.posterUrl}
					<div class="poster-wrap">
						<div class="poster-frame">
							<img class="poster" src={title.posterUrl} alt={copy.reveal.posterAlt.replace('{title}', title.title)} width="500" height="750" loading="eager" fetchpriority="high" decoding="async" />
						</div>
					</div>
				{/if}
				<div class="content">
					<div class="meta-row">
						<span class="meta-pill">{typeLabel}</span>
						{#if title.year}<span class="meta-pill muted">{title.year}</span>{/if}
						{#if title.genres?.[0]}<span class="meta-pill muted">{title.genres[0]}</span>{/if}
					</div>
					<h1 bind:this={titleHeading} tabindex="-1">{title.title}</h1>
					<p class="reason">{reason}</p>
					<div class="details">
						<span class="detail"><Icon name="Translate" size={17} />{languageRuntime}</span>
						{#if endsAt}<span class="detail"><Icon name="Clock" size={17} />{endsAt}</span>{/if}
					</div>
					{#if title.rating > 0}
						<div class="ratings" aria-label={copy.reveal.ratings}>
							<span class="rating"><Icon name="Star" size={15} weight="fill" />{copy.reveal.rating.replace('{rating}', title.rating.toFixed(1))}</span>
						</div>
					{/if}
				</div>
			</section>
			<aside class="ticket-stub" aria-label="Watch options">
				<p class="stub-label">Where to watch</p>
				{#if provider?.link}
					<a class="watch" href={provider.link} target="_blank" rel="noopener noreferrer">
						<Icon name="Television" size={22} />
						<span class="watch-copy">
							<span class="watch-title">{copy.reveal.providerLink.replace('{provider}', provider.name)}</span>
							<span class="watch-sub">Opens in a new tab</span>
						</span>
						<Icon name="ArrowSquareOut" size={20} />
					</a>
				{:else}
					<p class="unavailable">{copy.reveal.notStreaming}</p>
					{#if title.rentBuyLink}
						<a class="rent" href={title.rentBuyLink} target="_blank" rel="noreferrer">{copy.reveal.rentBuy} <Icon name="ArrowSquareOut" size={16} /></a>
					{/if}
				{/if}
				{#if title.trailerKey}
					<button bind:this={trailerButton} class="trailer-btn" type="button" onclick={openTrailer}><Icon name="Play" size={20} weight="fill" />{copy.reveal.trailer}</button>
				{/if}
			</aside>
		</div>

		<div class="actions">
			<button class="action primary" type="button" onclick={onAnother}><Icon name="ArrowsClockwise" size={17} />{copy.reveal.another}</button>
			<button class="action" data-action="seen" type="button" onclick={onSeen}><Icon name="Eye" size={17} />{copy.reveal.seen}</button>
			<button class="action" data-action="not-tonight" type="button" onclick={onNotTonight}><Icon name="EyeSlash" size={17} />{copy.reveal.notTonight}</button>
			<button class="action" type="button" aria-pressed={saved} onclick={toggleSaved}><Icon name="Bookmark" size={17} weight={saved ? 'fill' : 'regular'} />{saved ? copy.reveal.saved : copy.reveal.save}</button>
			<button class="action" type="button" onclick={shareTitle}><Icon name="ShareNetwork" size={17} />{copy.reveal.share}</button>
			<button class="action" type="button" onclick={copyTitle}><Icon name="CopySimple" size={17} />{copy.reveal.copyTitle}</button>
			<button class="action" type="button" onclick={onSurprise}><Icon name="Dice" size={17} />{copy.moodPicker.surprise}</button>
		</div>

		{#if memoryNote || widened || easterEgg || actionToast || utilityToast}
			<div class="notices">
				{#if actionToast || utilityToast}
					<div class="toast" role="status">
						<span>{utilityToast || actionToast}</span>
						<button type="button" aria-label={copy.reveal.closeToast} onclick={dismissToast}><Icon name="Close" size={18} /></button>
					</div>
				{/if}
				{#if memoryNote}<p class="note">{copy.reveal.memory}</p>{/if}
				{#if widened}<p class="note">{copy.reveal.widened}</p>{/if}
				{#if easterEgg}<p class="note easter">{easterEgg}</p>{/if}
			</div>
		{/if}

		<SiteFooter compact />
	</div>

	{#if title.trailerKey}
		<dialog bind:this={trailerDialog} aria-label={copy.reveal.trailerTitle.replace('{title}', title.title)} onclose={closeTrailer}>
			<form method="dialog"><button class="close" aria-label={copy.reveal.closeTrailer}><Icon name="Close" size={20} /></button></form>
			{#if trailerOpen}
				<iframe
					src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(title.trailerKey)}`}
					title={copy.reveal.trailerTitle.replace('{title}', title.title)}
					loading="lazy"
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
					referrerpolicy="strict-origin-when-cross-origin"
					allowfullscreen
				></iframe>
			{/if}
		</dialog>
	{/if}
</main>

<style>
	.reveal { position: relative; min-height: 100vh; overflow-x: hidden; color: var(--fg); }
	.backdrop { position: fixed; inset: 0; z-index: 0; pointer-events: none; }
	.backdrop img { width: 100%; height: 100%; object-fit: cover; filter: blur(28px) saturate(0.75) brightness(0.55); transform: scale(1.08); opacity: 0.38; }
	.backdrop-overlay { position: absolute; inset: 0; background: linear-gradient(180deg, color-mix(in srgb, var(--bg) 35%, transparent), color-mix(in srgb, var(--bg) 88%, transparent) 55%, var(--bg)); }
	.reveal-inner {
		position: relative; z-index: 1; width: min(100%, 88rem); margin: 0 auto;
		min-height: calc(100vh - var(--header-height)); display: flex; flex-direction: column; gap: 1.25rem;
		padding: max(1.25rem, env(safe-area-inset-top)) clamp(1rem, 4vw, 2.5rem) max(1rem, env(safe-area-inset-bottom));
	}
	.topbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0.25rem 0; }
	.eyebrow { display: inline-flex; align-items: center; gap: 0.6rem; font: 700 var(--text-xs) var(--font-ui); letter-spacing: 0.12em; text-transform: uppercase; color: var(--fg-muted); }
	.dot { width: 0.5rem; height: 0.5rem; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 5px color-mix(in srgb, var(--accent) 16%, transparent); }

	.ticket {
		display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(240px, 0.7fr);
		border: 1px solid var(--border);
		border-radius: 22px;
		background: var(--surface);
		color: var(--surface-ink);
		box-shadow: var(--shadow); overflow: hidden;
		animation: reveal-in 420ms var(--ease-enter) both;
	}
	@keyframes reveal-in { from { opacity: 0; transform: translateY(16px) scale(0.995); } to { opacity: 1; transform: translateY(0) scale(1); } }
	.ticket-main { display: grid; grid-template-columns: minmax(0, 320px) minmax(0, 1fr); gap: clamp(0.9rem, 2.2vw, 1.75rem); padding: clamp(1rem, 2.4vw, 1.5rem); align-items: start; min-width: 0; }
	.ticket-main.no-poster { grid-template-columns: minmax(0, 1fr); }
	.poster-wrap { min-width: 0; }
	.poster-frame { border-radius: 18px; overflow: hidden; background: color-mix(in srgb, var(--surface-ink) 8%, transparent); box-shadow: 0 14px 36px rgba(0,0,0,0.18); max-width: 100%; }
	.poster { display: block; width: 100%; aspect-ratio: 2 / 3; object-fit: cover; }
	.content { display: grid; gap: 0.75rem; align-content: start; min-width: 0; padding: 0.1rem 0; overflow-wrap: break-word; }
	.meta-row { display: flex; flex-wrap: wrap; gap: 0.5rem; }
	.meta-pill { display: inline-flex; align-items: center; min-height: 26px; padding: 0.2rem 0.6rem; border-radius: var(--radius-pill); background: var(--bg); color: var(--fg); font: 700 0.68rem var(--font-ui); letter-spacing: 0.04em; text-transform: uppercase; white-space: nowrap; }
	.meta-pill.muted { background: color-mix(in srgb, var(--surface-ink) 7%, transparent); color: color-mix(in srgb, var(--surface-ink) 76%, transparent); }
	h1 { font-size: clamp(1.9rem, 4.6vw, 3.8rem); line-height: 0.94; letter-spacing: -0.045em; max-width: 100%; overflow-wrap: anywhere; }
	.reason { font-size: clamp(0.95rem, 1.3vw, 1.08rem); line-height: 1.55; color: color-mix(in srgb, var(--surface-ink) 82%, transparent); max-width: 32rem; overflow-wrap: break-word; }
	.details { display: flex; flex-wrap: wrap; gap: 0.5rem 0.9rem; color: color-mix(in srgb, var(--surface-ink) 74%, transparent); font-size: 0.84rem; min-width: 0; }
	.detail { display: inline-flex; align-items: flex-start; gap: 0.4rem; min-width: 0; overflow-wrap: break-word; }
	.ratings { display: flex; flex-wrap: wrap; gap: 0.55rem; padding-top: 0.25rem; }
	.rating { display: inline-flex; align-items: center; gap: 0.35rem; min-height: 28px; padding: 0.25rem 0.6rem; border: 1px solid color-mix(in srgb, var(--surface-ink) 12%, transparent); border-radius: var(--radius-pill); background: color-mix(in srgb, var(--surface-ink) 3%, transparent); font: 700 0.72rem var(--font-ui); white-space: nowrap; }
	.rating :global(svg) { color: #d69500; }
	.ticket-stub {
		display: flex; flex-direction: column; justify-content: flex-start; gap: 0.75rem;
		padding: clamp(1rem, 2.2vw, 1.35rem);
		border-left: 1px dashed color-mix(in srgb, var(--surface-ink) 20%, transparent);
		background: color-mix(in srgb, var(--surface-ink) 2.5%, transparent);
		min-width: 0;
	}
	.stub-label { font: 700 var(--text-xs) var(--font-ui); letter-spacing: 0.1em; text-transform: uppercase; color: color-mix(in srgb, var(--surface-ink) 58%, transparent); }
	.watch {
		display: flex; align-items: center; gap: 0.7rem; min-height: 48px; padding: 0.7rem 0.85rem;
		border-radius: 14px; background: var(--bg); color: var(--fg); text-decoration: none;
		box-shadow: 0 8px 20px rgba(0,0,0,0.1); transition: transform var(--duration-fast) ease;
		min-width: 0;
	}
	.watch:hover { transform: translateY(-1px); }
	.watch-copy { display: grid; gap: 0.1rem; min-width: 0; flex: 1; }
	.watch-title { font: 700 0.84rem var(--font-ui); line-height: 1.25; overflow-wrap: break-word; }
	.watch-sub { font-size: 0.7rem; opacity: 0.74; }

	.unavailable { font-size: var(--text-sm); line-height: 1.55; color: color-mix(in srgb, var(--surface-ink) 74%, transparent); }
	.rent { display: inline-flex; align-items: center; gap: 0.35rem; color: var(--surface-ink); font-weight: 600; text-underline-offset: 0.2em; }
	.trailer-btn {
		display: inline-flex; align-items: center; justify-content: center; gap: 0.45rem; min-height: 40px;
		padding: 0.6rem 0.85rem; border: 1px solid color-mix(in srgb, var(--surface-ink) 16%, transparent); border-radius: var(--radius-pill);
		background: transparent; color: var(--surface-ink); font: 600 0.82rem var(--font-ui); cursor: pointer;
	}
	.trailer-btn:hover { background: color-mix(in srgb, var(--surface-ink) 5%, transparent); }
	.actions { display: flex; flex-wrap: wrap; gap: 0.5rem; align-items: center; }
	.action {
		display: inline-flex; align-items: center; justify-content: center; gap: 0.42rem; min-height: 38px; padding: 0.55rem 0.8rem;
		border: 1px solid color-mix(in srgb, var(--fg) 18%, transparent); border-radius: var(--radius-pill);
		background: color-mix(in srgb, var(--bg) 42%, transparent); color: var(--fg);
		font: 600 0.8rem var(--font-ui); cursor: pointer; backdrop-filter: blur(8px);
		transition: transform var(--duration-fast) ease, background-color var(--duration-fast) ease;
		max-width: 100%;
	}
	.action:hover { transform: translateY(-1px); background: color-mix(in srgb, var(--bg) 62%, transparent); }
	.action.primary { background: var(--accent); color: var(--accent-ink); border-color: transparent; box-shadow: 0 10px 24px color-mix(in srgb, var(--accent) 22%, transparent); }
	.action[aria-pressed='true'] { border-color: color-mix(in srgb, var(--fg) 40%, transparent); background: color-mix(in srgb, var(--fg) 10%, transparent); }
	.notices { display: grid; gap: 0.6rem; max-width: 46rem; }
	.toast {
		display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;
		padding: 0.6rem 0.6rem 0.6rem 0.85rem; border: 1px solid var(--border);
		border-radius: 14px; background: color-mix(in srgb, var(--bg) 78%, var(--soft) 22%);
		box-shadow: var(--shadow-soft); color: var(--fg); font-size: 0.84rem;
	}
	.toast button { width: 36px; height: 36px; display: grid; place-items: center; border: 0; border-radius: 10px; background: transparent; color: inherit; cursor: pointer; flex: 0 0 auto; }
	.toast button:hover { background: color-mix(in srgb, var(--fg) 8%, transparent); }
	.note { color: var(--fg-muted); font-size: var(--text-sm); line-height: 1.5; }
	.note.easter { color: var(--fg); }
	dialog { width: min(92vw, 62rem); max-width: 62rem; padding: 2.8rem 0.8rem 0.8rem; border: 1px solid var(--border-strong); border-radius: var(--radius-lg); background: var(--surface); color: var(--fg); box-shadow: var(--shadow); }
	dialog::backdrop { background: rgba(0,0,0,0.72); backdrop-filter: blur(4px); }
	dialog iframe { display: block; width: 100%; aspect-ratio: 16 / 9; border: 0; border-radius: 10px; background: #000; }
	.close { position: absolute; top: 0.55rem; right: 0.55rem; display: grid; width: 44px; height: 44px; place-items: center; border: 1px solid var(--border-strong); border-radius: 10px; background: transparent; color: inherit; cursor: pointer; }
	.reveal :global(footer) { margin-top: auto; padding-top: 0.5rem; }
	@media (max-width: 980px) {
		.ticket { grid-template-columns: 1fr; }
		.ticket-main { grid-template-columns: minmax(160px, 260px) minmax(0, 1fr); align-items: start; }
		.ticket-stub { border-left: 0; border-top: 1px dashed color-mix(in srgb, var(--surface-ink) 20%, transparent); }
	}
	@media (max-width: 700px) {
		.ticket-main { grid-template-columns: 1fr; gap: 0.85rem; }
		.poster-wrap { max-width: 260px; width: min(100%, 68vw); justify-self: start; }
		h1 { max-width: 100%; font-size: clamp(1.9rem, 9vw, 3rem); }
		.actions { display: grid; grid-template-columns: 1fr 1fr; gap: 0.45rem; }
		.action.primary { grid-column: span 2; }
	}
	@media (max-width: 460px) {
		.actions { grid-template-columns: 1fr; }
		.action.primary { grid-column: auto; }
		.poster-wrap { width: min(100%, 220px); }
		.ticket-main, .ticket-stub { padding: 0.9rem; }
	}
	@media (prefers-reduced-motion: reduce) {
		.ticket { animation: none; }
		.action:hover, .watch:hover { transform: none; }
	}
</style>
