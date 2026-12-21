<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import { copy } from '../lib/copy';
	import '#lib/styles/global.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<meta name="application-name" content={copy.brandName} />
	<meta name="description" content={copy.metaDescription} />
	<meta property="og:site_name" content={copy.brandName} />
	<meta property="og:title" content={copy.brandName} />
	<meta property="og:description" content={copy.metaDescription} />
	<meta property="og:type" content="website" />
</svelte:head>

{@render children()}
