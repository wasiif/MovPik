<script lang="ts">
	import { onMount } from 'svelte';
	import type { Mood, MoodName } from '../mood';
	import { copy } from '../copy';
	import Icon from './Icon.svelte';
	import SiteFooter from './SiteFooter.svelte';

	let {
		mood = $bindable<Mood>({ primary: 'heavy' }),
		onThemeChange,
		onContinue,
		onSurprise
	}: {
		mood?: Mood;
		onThemeChange?: (mood: MoodName) => void;
		onContinue?: () => void;
		onSurprise?: (mood: MoodName) => void;
	} = $props();

	const choices = Object.keys(copy.moodPicker.choices) as MoodName[];
	const moodIcons = {
		cozy: 'Coffee', heavy: 'CloudRain', hyped: 'Lightning', tense: 'Eye',
		funny: 'SmileyWink', romantic: 'Heart', weird: 'Alien'
	} as const;
	const selectedIndex = $derived(choices.indexOf(mood.primary));
	let trackEl: HTMLDivElement;
	let reducedMotion = false;

	onMount(() => {
		const preference = matchMedia('(prefers-reduced-motion: reduce)');
		const updatePreference = () => { reducedMotion = preference.matches; };
		updatePreference();
		preference.addEventListener('change', updatePreference);
		const frame = requestAnimationFrame(() => centerCard(mood.primary, false, false));
		return () => {
			cancelAnimationFrame(frame);
			preference.removeEventListener('change', updatePreference);
		};
	});

	function choose(primary: MoodName) {
		mood = { primary };
		onThemeChange?.(primary);
		if (!reducedMotion && typeof navigator !== 'undefined' && (navigator.userActivation?.hasBeenActive ?? true) && typeof navigator.vibrate === 'function') navigator.vibrate(8);
	}

	function centerCard(primary: MoodName, focus = false, smooth = true) {
		const card = trackEl?.querySelector<HTMLButtonElement>(`[data-mood="${primary}"]`);
		if (!card) return;
		card.scrollIntoView({ behavior: smooth && !reducedMotion ? 'smooth' : 'auto', block: 'nearest', inline: 'center' });
		if (focus) card.focus({ preventScroll: true });
	}

	function selectIndex(index: number) {
		const primary = choices[(index + choices.length) % choices.length];
		choose(primary);
		centerCard(primary, true);
	}

	function step(delta: number) {
		selectIndex(selectedIndex + delta);
	}

	function move(event: KeyboardEvent) {
		const current = choices.indexOf((event.target as HTMLButtonElement).dataset.mood as MoodName);
		if (current < 0) return;
		if (!['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
		event.preventDefault();
		if (event.key === 'Home') selectIndex(0);
		else if (event.key === 'End') selectIndex(choices.length - 1);
		else selectIndex(current + (event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1));
	}
</script>

<main class="picker">
	<div class="shell">
		<section class="intro" aria-labelledby="picker-title">
			<p class="eyebrow"><span class="spark"></span>{copy.carousel.eyebrow}</p>
			<h1 id="picker-title">{copy.moodPicker.headline}<br /><span class="hero-muted">{copy.moodPicker.headlineAccent}</span></h1>
			<p class="tagline">{copy.moodPicker.tagline}</p>
			<p class="selected-note"><span class="dot"></span>{copy.moodPicker.choices[mood.primary].label} selected</p>
		</section>

		<section class="carousel" aria-label={copy.moodPicker.groupLabel}>
			<div class="carousel-head">
				<p class="now-showing"><span class="live-dot"></span>{copy.carousel.nowShowing}</p>
				<div class="carousel-controls">
					<button type="button" aria-label={copy.carousel.previous} onclick={() => step(-1)}><Icon name="ArrowLeft" size={18} /></button>
					<button type="button" aria-label={copy.carousel.next} onclick={() => step(1)}><Icon name="ArrowRight" size={18} /></button>
				</div>
			</div>

			<div class="viewport">
				<div bind:this={trackEl} class="track" role="radiogroup" aria-label={copy.moodPicker.groupLabel} tabindex="-1" onkeydown={move}>
					{#each choices as choice, index (choice)}
						{@const info = copy.moodPicker.choices[choice]}
						<button
							class="card"
							class:selected={mood.primary === choice}
							type="button"
							role="radio"
							aria-checked={mood.primary === choice}
							tabindex={mood.primary === choice ? 0 : -1}
							data-mood={choice}
							onclick={() => selectIndex(index)}
						>
							<span class="poster" aria-hidden="true">
								<span class="perforations"></span>
								<span class="poster-top"><span>{String(index + 1).padStart(2, '0')}</span><Icon name="Play" size={12} weight="fill" /></span>
								<span class="poster-icon"><Icon name={moodIcons[choice]} size={42} weight={mood.primary === choice ? 'fill' : 'regular'} /></span>
								<span class="poster-bottom">{info.label}</span>
							</span>
							<span class="card-copy">
								<span class="card-label">{info.label}</span>
								<span class="card-subtitle">{info.subtitle}</span>
							</span>
						</button>
					{/each}
				</div>
			</div>

			<div class="carousel-foot">
				<p class="reel-count">{String(selectedIndex + 1).padStart(2, '0')} / {String(choices.length).padStart(2, '0')}</p>
				<div class="dots" role="group" aria-label={copy.moodPicker.groupLabel}>
					{#each choices as choice, index (choice)}
						{@const label = copy.moodPicker.choices[choice].label}
						<button
							class:active={mood.primary === choice}
							type="button"
							aria-label={copy.carousel.select.replace('{mood}', label)}
							aria-current={mood.primary === choice ? 'true' : undefined}
							onclick={() => selectIndex(index)}
						></button>
					{/each}
				</div>
			</div>

			<div class="hero-actions">
				<button class="continue" type="button" onclick={onContinue}>{copy.moodPicker.continue} <Icon name="ArrowRight" size={16} /></button>
				<button class="surprise" type="button" onclick={() => onSurprise?.(mood.primary)}><Icon name="Dice" size={15} />{copy.moodPicker.surprise}</button>
			</div>
		</section>
		<SiteFooter />
	</div>
</main>

<style>
	.picker { min-height: calc(100vh - var(--header-height)); display: flex; align-items: center; justify-content: center; padding: clamp(1rem, 3vw, 2rem); }
	.shell { width: min(100%, 76rem); display: grid; grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr); gap: clamp(1.5rem, 4vw, 3.5rem); align-items: center; }
	.intro { display: grid; gap: 1rem; align-content: center; max-width: 26rem; }
	.eyebrow { display: inline-flex; align-items: center; gap: 0.55rem; font: 700 0.72rem var(--font-ui); letter-spacing: 0.14em; text-transform: uppercase; color: var(--fg-muted); }
	.spark { width: 0.5rem; height: 0.5rem; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 5px color-mix(in srgb, var(--accent) 16%, transparent); }
	h1 { font-size: clamp(2.6rem, 5.4vw, 4.4rem); line-height: 0.93; letter-spacing: -0.045em; }
	.hero-muted { color: color-mix(in srgb, var(--fg) 58%, var(--fg-muted)); }
	.tagline { font-size: 1rem; line-height: 1.7; color: var(--fg-muted); max-width: 24rem; }
	.hero-actions { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 0.55rem; padding-top: 0.85rem; border-top: 1px solid var(--border); }
	.continue, .surprise { display: inline-flex; min-height: 44px; align-items: center; justify-content: center; gap: 0.5rem; padding: 0.65rem 1rem; border-radius: var(--radius-pill); font: 700 0.88rem var(--font-ui); cursor: pointer; transition: transform var(--duration-fast) ease, background-color var(--duration-fast) ease; }
	.continue { border: 0; background: var(--accent); color: var(--accent-ink); }
	.continue:hover { filter: brightness(1.04); transform: translateY(-1px); }
	.surprise { border: 1px solid var(--border-strong); background: transparent; color: var(--fg); }
	.surprise:hover { background: color-mix(in srgb, var(--fg) 8%, transparent); transform: translateY(-1px); }
	.selected-note { display: inline-flex; align-items: center; gap: 0.5rem; font-size: 0.8rem; color: var(--fg-muted); }
	.dot { width: 0.4rem; height: 0.4rem; border-radius: 50%; background: var(--accent); flex: 0 0 auto; }

	.carousel { min-width: 0; display: grid; gap: 0.6rem; padding: 1rem; border: 1px solid var(--border); border-radius: 22px; background: color-mix(in srgb, var(--bg-elevated) 90%, transparent); box-shadow: var(--shadow-soft); }
	.carousel-head, .carousel-foot { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; }
	.now-showing { display: inline-flex; align-items: center; gap: 0.5rem; font: 700 0.7rem var(--font-ui); letter-spacing: 0.12em; text-transform: uppercase; color: var(--fg-muted); }
	.live-dot { width: 0.42rem; height: 0.42rem; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent) 16%, transparent); }
	.carousel-controls { display: inline-flex; gap: 0.35rem; }
	.carousel-controls button { display: grid; width: 36px; height: 36px; place-items: center; border: 1px solid var(--border); border-radius: 50%; background: transparent; color: var(--fg); cursor: pointer; }
	.carousel-controls button:hover { background: color-mix(in srgb, var(--fg) 8%, transparent); border-color: var(--border-strong); }

	.viewport { min-width: 0; overflow-x: auto; overflow-y: hidden; overscroll-behavior-inline: contain; scroll-snap-type: x mandatory; scrollbar-width: none; }
	.viewport::-webkit-scrollbar { display: none; }
	.track { display: flex; gap: 0.75rem; width: max-content; padding: 0.45rem 0.25rem 0.75rem; }
	.card { --card-accent: var(--accent); --card-soft: var(--accent-soft); position: relative; display: grid; width: clamp(148px, 18vw, 190px); flex: 0 0 auto; gap: 0.6rem; padding: 0; border: 0; border-radius: 16px; background: transparent; color: var(--fg); text-align: left; cursor: pointer; scroll-snap-align: center; transition: transform var(--duration-base) var(--ease-standard); }
	.card[data-mood='cozy'] { --card-accent: var(--mood-cozy); --card-soft: var(--mood-cozy-soft); }
	.card[data-mood='heavy'] { --card-accent: var(--mood-heavy); --card-soft: var(--mood-heavy-soft); }
	.card[data-mood='hyped'] { --card-accent: var(--mood-hyped); --card-soft: var(--mood-hyped-soft); }
	.card[data-mood='tense'] { --card-accent: var(--mood-tense); --card-soft: var(--mood-tense-soft); }
	.card[data-mood='funny'] { --card-accent: var(--mood-funny); --card-soft: var(--mood-funny-soft); }
	.card[data-mood='romantic'] { --card-accent: var(--mood-romantic); --card-soft: var(--mood-romantic-soft); }
	.card[data-mood='weird'] { --card-accent: var(--mood-weird); --card-soft: var(--mood-weird-soft); }
	.card:hover { transform: translateY(-3px); }
	.card.selected { transform: translateY(-5px); }
	.poster { position: relative; display: grid; aspect-ratio: 2 / 3; place-items: center; overflow: hidden; border: 1px solid var(--border); border-radius: 16px; background: radial-gradient(circle at 78% 12%, color-mix(in srgb, var(--card-soft) 90%, transparent), transparent 58%), linear-gradient(150deg, color-mix(in srgb, var(--card-soft) 60%, var(--surface)), color-mix(in srgb, var(--surface) 85%, var(--bg))); box-shadow: var(--shadow-soft); }
	.card.selected .poster { border-color: var(--card-accent); box-shadow: 0 0 0 1px var(--card-accent), 0 18px 36px color-mix(in srgb, var(--card-accent) 16%, transparent); }
	.perforations { position: absolute; inset: 0.45rem 0 auto; height: 3px; background: repeating-linear-gradient(90deg, color-mix(in srgb, var(--card-accent) 45%, transparent) 0 5px, transparent 5px 12px); opacity: 0.7; }
	.poster::after { position: absolute; inset: auto 0 0.45rem; height: 3px; background: repeating-linear-gradient(90deg, color-mix(in srgb, var(--card-accent) 45%, transparent) 0 5px, transparent 5px 12px); content: ''; opacity: 0.7; }
	.poster-top, .poster-bottom { position: absolute; left: 0.8rem; right: 0.8rem; display: flex; align-items: center; justify-content: space-between; font: 700 0.66rem var(--font-ui); letter-spacing: 0.1em; text-transform: uppercase; color: color-mix(in srgb, var(--card-accent) 85%, var(--fg)); }
	.poster-top { top: 1rem; }
	.poster-bottom { bottom: 1rem; justify-content: flex-start; }
	.poster-icon { display: grid; width: 4.5rem; height: 4.5rem; place-items: center; border: 1px solid color-mix(in srgb, var(--card-accent) 34%, transparent); border-radius: 50%; background: color-mix(in srgb, var(--card-soft) 72%, transparent); color: var(--card-accent); }
	.card-copy { display: grid; gap: 0.15rem; min-width: 0; padding: 0 0.15rem; }
	.card-label { font: 700 0.92rem/1.2 var(--font-ui); }
	.card-subtitle { font: 500 0.74rem/1.35 var(--font-ui); color: var(--fg-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.reel-count { font: 700 0.72rem var(--font-ui); letter-spacing: 0.1em; color: var(--fg-muted); font-variant-numeric: tabular-nums; }
	.dots { display: inline-flex; align-items: center; gap: 0.1rem; }
	.dots button { display: grid; width: 24px; height: 24px; place-items: center; border: 0; background: transparent; cursor: pointer; }
	.dots button::before { width: 6px; height: 6px; border-radius: var(--radius-pill); background: var(--border-strong); content: ''; transition: width var(--duration-base) var(--ease-standard), background-color var(--duration-fast) ease; }
	.dots button.active::before { width: 18px; background: var(--accent); }
	.shell :global(footer) { grid-column: 1 / -1; margin-top: 0.25rem; }

	@media (max-width: 900px) {
		.shell { grid-template-columns: 1fr; gap: 1.25rem; align-content: center; }
		.intro { max-width: none; }
		.carousel { width: 100%; max-width: none; }
	}
	@media (max-width: 560px) {
		.picker { padding: 1rem 0.9rem; align-items: flex-start; }
		.shell { align-content: start; padding-top: 0.5rem; }
		h1 { font-size: 2.5rem; }
		.hero-actions { grid-template-columns: 1.35fr 1fr; }
		.continue, .surprise { min-height: 48px; }
		.carousel { padding: 0.8rem; }
		.card { width: 152px; }
		.card-subtitle { white-space: normal; }
	}
	@media (prefers-reduced-motion: reduce) {
		.card, .dots button::before, .continue, .surprise { transition: none; }
		.card:hover, .card.selected, .continue:hover, .surprise:hover { transform: none; }
	}
</style>
