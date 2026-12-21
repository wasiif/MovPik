<script lang="ts">
	import { copy } from '../copy';
	import { theme } from '../theme.svelte';
	import Icon from './Icon.svelte';

	let { onHome }: { onHome?: () => void } = $props();

	$effect(() => {
		document.documentElement.dataset.theme = theme.mode;
	});

	function handleHome(event: MouseEvent) {
		if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		onHome?.();
	}
</script>

<header class="app-header">
	<a class="brand" href="/" onclick={handleHome} aria-label={copy.appHeader.homeLabel}>
		<span class="brand-mark"><Icon name="Popcorn" size={18} weight="fill" /></span>
		<span class="brand-name">{copy.brandName}</span>
	</a>

	<p class="header-note">{copy.appHeader.note}</p>

	<button
		class="theme-toggle"
		type="button"
		onclick={() => theme.toggle()}
		aria-label={theme.mode === 'dark' ? copy.appHeader.lightLabel : copy.appHeader.darkLabel}
		title={theme.mode === 'dark' ? copy.appHeader.lightLabel : copy.appHeader.darkLabel}
	>
		<Icon name={theme.mode === 'dark' ? 'Sun' : 'Moon'} size={20} weight="fill" />
	</button>
</header>

<style>
	.app-header {
		position: sticky;
		top: 0;
		z-index: 50;
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		height: var(--header-height);
		padding: 0 clamp(1rem, 4vw, 2.5rem);
		border-bottom: 1px solid var(--border);
		background: color-mix(in srgb, var(--bg) 84%, transparent);
		backdrop-filter: blur(14px);
	}

	.brand {
		justify-self: start;
		display: inline-flex;
		min-height: 44px;
		align-items: center;
		gap: 0.6rem;
		border-radius: var(--radius-pill);
		color: var(--fg);
		text-decoration: none;
	}

	.brand-mark {
		display: grid;
		width: 2rem;
		height: 2rem;
		place-items: center;
		border-radius: 10px;
		background: var(--accent);
		color: var(--accent-ink);
		box-shadow: 0 6px 16px color-mix(in srgb, var(--accent) 24%, transparent);
	}

	.brand-name {
		font: 700 1.05rem/1 var(--font-display);
		letter-spacing: -0.03em;
	}

	.header-note {
		justify-self: center;
		font: 600 0.7rem/1 var(--font-ui);
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--fg-muted);
		white-space: nowrap;
	}

	.theme-toggle {
		justify-self: end;
		display: grid;
		width: 44px;
		height: 44px;
		place-items: center;
		border: 1px solid var(--border);
		border-radius: 50%;
		background: color-mix(in srgb, var(--surface) 76%, transparent);
		color: var(--fg);
		cursor: pointer;
		transition: background-color var(--duration-fast) ease, border-color var(--duration-fast) ease, transform var(--duration-fast) ease;
	}

	.theme-toggle:hover {
		background: color-mix(in srgb, var(--fg) 9%, transparent);
		border-color: var(--border-strong);
		transform: translateY(-1px);
	}

	@media (max-width: 720px) {
		.app-header { grid-template-columns: 1fr auto; }
		.header-note { display: none; }
		.brand-name { font-size: 1rem; }
	}

	@media (prefers-reduced-motion: reduce) {
		.theme-toggle:hover { transform: none; }
	}
</style>
