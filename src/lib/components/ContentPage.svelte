<script lang="ts">
	import 'katex/dist/katex.min.css';
	import '#lib/content-styles.css';
	import type { PageContentData } from '#lib/types.ts';

	interface Props {
		data: PageContentData;
	}

	let { data }: Props = $props();
</script>

<svelte:head>
	<title>{data.metadata.title}</title><meta
		name="description"
		content={data.metadata.description}
	/>
</svelte:head>

<h1 class="my-4 text-4xl font-bold">{data.metadata.title}</h1>
<hr class="my-4 border" />
<article
	class="prose prose-img:my-0 prose-img:rounded-lg prose-img:mx-auto prose-img:shadow-lg"
>
	<data.component></data.component>
</article>
