<script lang="ts">
	import { page } from '$app/state';
	import { copy } from '../lib/copy';
	import Icon from '../lib/components/Icon.svelte';
	import SiteFooter from '../lib/components/SiteFooter.svelte';
</script>

<svelte:head>
	<title>{page.status === 404 ? copy.notFound.title : copy.notFound.errorTitle}</title>
</svelte:head>

<main class="error-screen">
	<div class="card">
		<p class="eyebrow"><span class="dot"></span>{page.status}</p>
		<h1>{page.status === 404 ? copy.notFound.title : copy.notFound.errorTitle}</h1>
		<p class="hint">{page.status === 404 ? copy.notFound.hint : copy.notFound.errorHint}</p>
		<a class="home" href="/"><Icon name="ArrowLeft" size={18} />{copy.notFound.home}</a>
	</div>
	<SiteFooter />
</main>

<style>
	.error-screen {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 1.5rem;
		padding: max(1.25rem, env(safe-area-inset-top)) clamp(1rem, 4vw, 2rem) max(1rem, env(safe-area-inset-bottom));
	}
	.card {
		width: min(100%, 42rem);
		display: grid;
		gap: 1rem;
		padding: clamp(1.25rem, 4vw, 2rem);
		border: 1px solid var(--border);
		border-radius: var(--radius-xl);
		background: color-mix(in srgb, var(--bg) 55%, var(--soft) 45%);
		box-shadow: var(--shadow);
	}
	.eyebrow { display: inline-flex; align-items: center; gap: 0.6rem; font: 700 var(--text-xs) var(--font-ui); letter-spacing: 0.12em; text-transform: uppercase; color: var(--fg-muted); }
	.dot { width: 0.5rem; height: 0.5rem; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 5px color-mix(in srgb, var(--accent) 16%, transparent); }
	h1 { font-size: clamp(2rem, 5vw, 3.5rem); line-height: 0.96; max-width: 12ch; }
	.hint { max-width: 30rem; font-size: var(--text-lg); line-height: 1.45; color: var(--fg-muted); }
	.home {
		display: inline-flex; width: fit-content; min-height: 48px; align-items: center; gap: 0.55rem;
		padding: 0.8rem 1.2rem; border-radius: var(--radius-pill); background: var(--accent); color: var(--accent-ink);
		font: 700 var(--text-sm) var(--font-ui); text-decoration: none; margin-top: 0.25rem;
	}
	.home:hover { transform: translateY(-1px); }
	.error-screen :global(footer) { width: min(100%, 42rem); margin-top: auto; }
	@media (prefers-reduced-motion: reduce) { .home:hover { transform: none; } }
</style>
