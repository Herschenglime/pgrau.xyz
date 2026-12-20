import type { ContentModules } from '#lib/types.ts';
import { loadContent, getEntries } from '#lib/utils.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const prerender = 'auto';

const contentDir = '/src/lib/content/projects/';
const modules = import.meta.glob(
	'/src/lib/content/projects/*.svx'
) as ContentModules;

export const load = (async ({ params }) => {
	return loadContent(modules, contentDir, params.slug);
}) satisfies PageLoad;

export const entries: EntryGenerator = async () => {
	return getEntries(modules, contentDir);
};
