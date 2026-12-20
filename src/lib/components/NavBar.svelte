<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { Path } from '$app/types';

	type SlugItem = {
		slug: string;
	};

	let { slugList = [] }: { slugList?: SlugItem[] } = $props();

	const manualItems = [
		{ slug: 'projects', label: 'Projects' },
		{ slug: 'posts', label: 'Posts' }
	];

	const items = $derived([
		...manualItems,
		...slugList.map((item) => ({
			...item,
			label: item.slug.replace(/-/g, ' ')
		}))
	]);
</script>

<div class="navbar bg-base-100 shadow-sm">
	<div class="navbar-start">
		<div class="dropdown">
			<div
				tabindex="0"
				role="button"
				class="btn btn-ghost lg:hidden"
				aria-label="Open menu"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					class="h-5 w-5"
					fill="none"
					viewBox="0 0 24 24"
					stroke="currentColor"
				>
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M4 6h16M4 12h8m-8 6h16"
					></path>
				</svg>
			</div>
			<ul
				tabindex="-1"
				class="dropdown-content menu z-1 mt-3 w-52 menu-sm rounded-box bg-base-100 p-2 shadow"
			>
				{#each items as item (item.slug)}
					<li>
						<a
							href={resolve(item.slug as Path)}
							class={[
								'capitalize',
								{
									active: page.url.pathname === resolve(item.slug as Path)
								}
							]}
						>
							{item.label}
						</a>
					</li>
				{/each}
			</ul>
		</div>
		<a class="btn btn-ghost text-xl" href={resolve('/')}>pgrau.xyz</a>
	</div>

	<div class="navbar-end hidden lg:flex">
		<ul class="menu menu-horizontal px-1">
			{#each items as item (item.slug)}
				<li>
					<a
						href={resolve(item.slug as Path)}
						class={[
							'capitalize',
							{
								active: page.url.pathname === resolve(item.slug as Path)
							}
						]}
					>
						{item.label}
					</a>
				</li>
			{/each}
		</ul>
	</div>
</div>
