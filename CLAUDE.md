# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

Package manager is **bun** (`bun.lock`). A Nix flake + direnv (`.envrc`) provides node/bun.

```bash
bun install
bun run prepare        # svelte-kit sync; required after a fresh install or the md metadata exports error out
bun run dev            # also available as the "dev" config in .claude/launch.json
bun run build
bun run preview
bun run check          # svelte-check (types)
bun run lint           # prettier --check + eslint
bun run format         # prettier --write
```

There are no tests.

## Stack

SvelteKit 3 + Svelte 5 (runes) on Vite 8, TypeScript 6 (held below 7 until typescript-eslint supports it), mdsvex 1.x for Markdown, Tailwind 4 (configured CSS-first in `src/app.css` via `@plugin` for `@tailwindcss/typography` and `daisyui`). `tailwind.config.ts` is **not** loaded by Tailwind 4 (no `@config` directive), so its typography override has no effect. Adapter is currently `adapter-auto`; `adapter-cloudflare` and `wrangler` are installed and the Cloudflare adapter is commented out in `vite.config.ts`.

SvelteKit 3 has no `svelte.config.js`: kit options, preprocessors and the mdsvex config all live in `vite.config.ts` (passed to `sveltekit({...})`). `tsconfig.json` extends `$app/tsconfig`. The lib alias is `#lib/...` (Node subpath imports in `package.json`), not `$lib`; TS imports include the `.ts` extension. `resolve()` from `$app/paths` takes pathnames without a leading slash (`resolve('projects/foo')`); a leading slash means a route ID. ESLint enforces `resolve()` on every internal `href`.

Originally forked from `magicalpuffin/template-sveltekit-md-docs`; `src/lib/content/about.svx` is still template text.

## Content architecture

All content is `.svx` (mdsvex) files with YAML frontmatter, compiled to Svelte components by mdsvex. Frontmatter shape is `ContentMetadata` in `src/lib/types.ts` (`title`, `description`, optional `context`, `date`, `image`).

Collections are defined by **directory**, and each collection is wired up by hand in a route:

| Content dir                      | Route                         | Index page                                                                    |
| -------------------------------- | ----------------------------- | ----------------------------------------------------------------------------- |
| `src/lib/content/*.svx`          | `src/routes/[slug]/`          | none; slugs auto-added to the navbar via `+layout.ts`                         |
| `src/lib/content/projects/*.svx` | `src/routes/projects/[slug]/` | `routes/projects/+page.*` renders `projects.svx` + `Timeline`                 |
| `src/lib/content/posts/*.svx`    | `src/routes/posts/[slug]/`    | `routes/posts/+page.svelte` renders `posts.svx` only (dir does not exist yet) |

Each `[slug]/+page.ts` does `import.meta.glob('<dir>/*.svx')` and passes the modules + dir string to `loadContent` / `getEntries` in `src/lib/utils.ts`. The glob pattern and the `contentDir` string must match. Detail pages render through `ContentPage.svelte` (title, `<hr>`, `prose` article, KaTeX CSS). Index-page intro text lives in a sibling `.svx` next to the `+page.svelte` (`home.svx`, `projects.svx`, `posts.svx`).

To add a new collection: create the content dir, copy a `[slug]` route pair with updated glob/contentDir, and add an index page. Navbar entries for collections are hardcoded in `NavBar.svelte` (`manualItems`).

`getTimelinePages` sorts by `date` (parsed leniently by `parseDateLoose`, accepts ISO, `Month YYYY`, etc.); missing/unparseable dates sort last. `image` in frontmatter is a plain URL into `static/` (e.g. `/drone.jpg`).

All routes set `prerender = "auto"`; `entries()` generators enumerate slugs for prerendering.

## Markdown pipeline (`vite.config.ts`)

mdsvex 1.x is a Vite plugin (listed before `sveltekit()`), with its own parser. It runs no remark/rehype plugins. Documents are **PFM (Penguin-Flavoured Markdown)**, not CommonMark/GFM:

- `*strong*`, `_emphasis_` (not `**`/`*`).
- Math: inline ``$`x`$``, display as a ` ```math ` fence. Plain `$` is literal. Rendered with KaTeX; CSS is imported from the `katex` package in `ContentPage.svelte`.
- `npx @mdsvex/migrate --math <path>` converts CommonMark/GFM documents (e.g. from Obsidian) to PFM.
- `.svx` files are formatted by `@mdsvex/prettier-plugin`, which keeps PFM emphasis markers. Don't give them a `.md` extension: Prettier's built-in Markdown formatter would rewrite `*strong*` to `_emphasis_`.
- In prose, `{` starts a Svelte expression and `<` a tag; escape as `\{` / `\<`.

Config:

- `highlight`: Shiki (`github-dark`) at build time. Only languages in `createHighlighter` are loaded; others render as plain code.
- `rewrite`: links to `/src/lib/content/<path>.svx` become `/<path>`, so files can cross-link by repo path. Images at `/static/...` are rewritten to `/...` and served unoptimized.
- Images with a relative path (`./img/x.jpg`, relative to the document) are imported and optimized via `@sveltejs/enhanced-img` (renders a `<picture>`); a missing file fails the build.

`.svx` files can import and use Svelte components. Image captions: an `_emphasis_` line directly after an image is styled as a centered caption (`src/lib/content-styles.css`).

## Code style

Prettier config is tabs, single quotes, no trailing commas. `prettier-plugin-tailwindcss` is installed but not enabled in `.prettierrc`.
