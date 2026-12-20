import adapter from '@sveltejs/adapter-auto';
// import adapter from '@sveltejs/adapter-cloudflare';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { enhancedImages } from '@sveltejs/enhanced-img';
import { sveltekit } from '@sveltejs/kit/vite';
import { mdsvex } from 'mdsvex';
import { createHighlighter } from 'shiki';
import { defineConfig } from 'vite';

const theme = 'github-dark';

const highlighter = await createHighlighter({
	themes: [theme],
	langs: [
		'javascript',
		'typescript',
		'svelte',
		'html',
		'markdown',
		'toml',
		'sh',
		'powershell',
		'python'
	]
});
const loadedLangs = new Set(highlighter.getLoadedLanguages());

export default defineConfig({
	plugins: [
		mdsvex({
			extensions: ['.svx', '.md'],
			math: { renderer: 'katex' },
			// Fences in a language not loaded above render as plain code.
			highlight: (code, { lang, inline }) =>
				inline || !loadedLangs.has(lang)
					? null
					: highlighter.codeToHtml(code, { lang, theme }),
			rewrite: (url, { type }) => {
				if (type === 'link') {
					// Repo-path links between content files: /src/lib/content/x/y.md -> /x/y
					const match = url.match(/^\/src\/lib\/content\/(.+)\.md(#.*)?$/);
					if (match) return `/${match[1]}${match[2] ?? ''}`;
				} else if (url.startsWith('/static/')) {
					// Absolute /static/ images aren't optimized; serve them from the site root.
					return url.slice('/static'.length);
				}
			}
		}),
		enhancedImages(),
		sveltekit({
			preprocess: [vitePreprocess()],
			extensions: ['.svelte', '.svx', '.md'],
			// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
			// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
			// See https://svelte.dev/docs/kit/adapters for more information about adapters.
			adapter: adapter()
		})
	]
});
