<script lang="ts">
	import HomeMarkdown, { metadata } from './home.svx';
	import type { ContentMetadata } from '#lib/types.ts';
	const homeMetadata = metadata as ContentMetadata;
</script>

<svelte:head>
	<title>{homeMetadata.title}</title><meta
		name="description"
		content={homeMetadata.description}
	/>
</svelte:head>

<article class="prose mx-auto">
	<HomeMarkdown />
</article>
