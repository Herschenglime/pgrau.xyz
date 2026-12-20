import type { ContentModules } from '#lib/types.ts';
import { pathToSlug } from '#lib/utils.ts';
import type { LayoutLoad } from './$types';

export const prerender = 'auto';

export const load = (async () => {
	const modules = import.meta.glob('/src/lib/content/*.svx') as ContentModules;

	let slugList = Object.keys(modules).map((path) => {
		return { slug: pathToSlug(path, '/src/lib/content/') };
	});

	slugList = slugList.sort((a, b) => a.slug.localeCompare(b.slug));

	return { slugList };
}) satisfies LayoutLoad;
