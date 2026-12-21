<script lang="ts">
	import { copy } from '../copy';
	import Icon from './Icon.svelte';

	let { compact = false }: { compact?: boolean } = $props();
</script>

<footer class:compact>
	<div class="brand">
		<strong>{copy.brandName}</strong>
		<span>{copy.footer.credit}</span>
	</div>
	<nav aria-label={copy.footer.linksLabel}>
		<a class="footer-link" href={copy.footer.githubUrl} target="_blank" rel="noopener noreferrer" aria-label={copy.footer.githubLabel}>
			<Icon name="GithubLogo" size={18} /> <span>{copy.footer.github}</span> <Icon name="ArrowSquareOut" size={16} />
		</a>
	</nav>
	<details>
		<summary><Icon name="Info" size={16} /><span>{copy.footer.about}</span></summary>
		<div class="attributions">
			<p>{copy.tmdbAttribution} <a href={copy.footer.tmdbUrl} target="_blank" rel="noopener noreferrer">{copy.footer.tmdb}</a>.</p>
			<p>{copy.footer.justWatchAttribution} <a href={copy.footer.justWatchUrl} target="_blank" rel="noopener noreferrer">{copy.footer.justWatch}</a></p>
			<p>{copy.footer.ratings}</p>
			<p class="joke">{copy.footer.joke}</p>
		</div>
	</details>
</footer>

<style>
	footer {
		position: relative;
		z-index: 4;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem 1rem;
		padding: 0.9rem 0 0.25rem;
		color: color-mix(in srgb, currentColor 82%, transparent);
		font: 500 var(--text-xs)/1.4 var(--font-ui);
	}
	.brand { display: flex; align-items: baseline; gap: 0.55rem; min-width: 0; }
	.brand strong { color: currentColor; font: 700 0.95rem var(--font-display); letter-spacing: -0.02em; }
	.brand span { color: color-mix(in srgb, currentColor 72%, transparent); }
	nav { display: flex; align-items: center; gap: 0.2rem; margin-left: auto; }
	.footer-link, summary {
		display: inline-flex;
		min-height: 40px;
		align-items: center;
		gap: 0.35rem;
		padding: 0.35rem 0.6rem;
		border-radius: var(--radius-pill);
		color: inherit;
		text-decoration: none;
		transition: background-color var(--duration-fast) ease, color var(--duration-fast) ease;
	}
	.footer-link:hover, summary:hover { background: color-mix(in srgb, currentColor 10%, transparent); color: currentColor; }
	.footer-link span { text-decoration: underline; text-underline-offset: 0.18em; text-decoration-color: color-mix(in srgb, currentColor 35%, transparent); }
	details { position: relative; }
	summary { cursor: pointer; list-style: none; user-select: none; }
	summary::-webkit-details-marker { display: none; }
	.attributions {
		position: absolute;
		right: 0;
		bottom: calc(100% + 0.6rem);
		display: grid;
		width: min(30rem, calc(100vw - 2rem));
		gap: 0.55rem;
		padding: 1rem 1.05rem;
		border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		border-radius: var(--radius-md);
		background: color-mix(in srgb, var(--bg) 88%, var(--surface) 12%);
		color: var(--fg);
		box-shadow: var(--shadow-soft);
		backdrop-filter: blur(10px);
	}
	.attributions p { margin: 0; line-height: 1.55; }
	.attributions a { text-decoration: underline; text-underline-offset: 0.18em; }
	.joke { color: color-mix(in srgb, var(--fg) 72%, transparent); }
	.compact { padding-top: 1.25rem; }
	@media (max-width: 700px) {
		footer { justify-content: flex-start; }
		nav { margin-left: 0; }
		.attributions { right: auto; left: 0; }
	}
</style>
