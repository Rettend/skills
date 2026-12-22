---
reviewed: 2026-11-18
review_after: 2026-12-02
---

# Marko 6

Use Marko Run for file-based pages, layouts, request handlers, and streaming server rendering. Choose its static adapter for pages rendered at build time. Use `@marko/vite` directly when another server already owns routing.

## Versions

- `marko`: `6.5.0`, requiring Node 22.12 or newer. 6.4.16 is the last 6.4 patch; both include streaming, hydration, and resume fixes since 6.4.1.
- `@marko/run`: `0.11.17` (accepts Marko 5–6), with `@marko/vite` `6.1.14` and Vite 8 support.
- `@marko/run-adapter-static`: `2.0.11`.
- `@marko/type-check`: `3.2.4`, using TypeScript `^6.0.3`.
- `prettier-plugin-marko`: `4.1.5`, with Prettier 3.

These versions and their peer ranges were read from the registry on 2026-11-18; they have not been built together here. Use Bun for packages and scripts, and Node 24.11 or newer with Vite+ (24.22 or newer when the project also uses cf). Follow [Toolchain](toolchain.md) for the Vite alias and scoped override so Marko Run and the application resolve the same Vite implementation.

Use the `latest` tag; `next` still points to an old 6.1 prerelease. Marko 6.5 adds `Marko.TemplateOf` for typing generic templates. It also treats templates whose only Tags API sign is the deprecated `<attrs>` or `<effect>` tag as Class API; mark those with `<!-- use tags -->` or move them into a `tags/` directory.

## Configuration and routes

Marko Run registers the Marko compiler, so one plugin is enough. This example builds a static site:

```ts
import marko from '@marko/run/vite'
import staticAdapter from '@marko/run-adapter-static'
import UnoCSS from '@unocss/vite'
import { defineConfig } from 'vite-plus'

export default defineConfig({
  plugins: [marko({ adapter: staticAdapter() }), UnoCSS()],
})
```

Use `marko-run dev`, `marko-run build`, and `marko-run preview` in package scripts. The build command runs the server build, then the browser build, then the adapter. Keep this command when adding Vite+ so both builds still run.

Put pages in `src/routes/+page.marko` and nested route directories. A `+layout.marko` receives `content: Marko.Body`; render it with `<${input.content}/>`. Use `+handler.ts` and `+middleware.ts` for requests, and `+404.marko` for the missing-page template.

Import `virtual:uno.css` in the shared layout. UnoCSS recognizes `.marko` files; `content.filesystem: ['src/**/*.marko']` also scans the original templates. Include TypeScript class maps separately and keep utility names complete.

## Templates

Read the relevant pages from [Marko's documentation index](https://markojs.com/llms.txt) when writing templates.

```marko
<let/count=0>
<const/doubled=count * 2>
<button onClick() { count++ }>Count: ${count}</button>
<output>${doubled}</output>
```

Use tag variables, function event handlers, and `<style>` tags. When migrating Marko 5, replace scriptlets, component classes, old style blocks, and string-named event handlers with their Marko 6 equivalents.

Keep render expressions pure. Assigning a `<let>` updates its value immediately; derived `<const>` values and the DOM update afterward. Use `<script>` for browser effects and `$signal` for cleanup. Use `<lifecycle>` for widgets that need mount, update, and destroy hooks.

Export an `Input` interface for component inputs. Generate route types through development or a build, then include `.marko-run/routes.d.ts` in the template-checking configuration.

## Typechecking and formatting

Run `tsc --noEmit` for ordinary TypeScript and `marko-type-check --project tsconfig.marko.json` for templates. Set `noEmit: true` for application checks. The template checker needs its own compatible TypeScript dependency alongside the application's TypeScript 7.

Use Oxlint and Oxfmt for supported files. Format `.marko` files with Prettier and `prettier-plugin-marko`; run `prettier --check "src/**/*.marko"` alongside `vp fmt --check`. The current Oxc tools do not parse Marko templates.

When upgrading the template checker, verify that it catches errors in both `.marko` files and their imported TypeScript. Revisit the separate formatter when Oxfmt adds Marko support.

## Cloudflare hosting

The static adapter writes assets to `dist/public`. It renders known routes and crawls their links. Supply `staticAdapter({ urls: [...] })` for dynamic pages the crawler cannot discover.

Match the generated files to Cloudflare's HTML handling. Adapter 2.0.10 and later can emit a `page.html` meta-refresh redirect beside `page/index.html` when trailing-slash redirects are enabled. If Cloudflare handles that redirect, remove only the generated redirect stub. Place the generated error page at root `404.html` when using Cloudflare's `404-page` handling.

Build Marko first, then package its assets with the Cloudflare builder. `cf build` does not run extra steps from the app's package scripts. Keep asset packaging separate if cf's Vite detection would bypass Marko Run's two-part build; see [Cloudflare](cloudflare.md).

For server rendering on Workers, a custom Worker adapter can call `router.fetch(request, platform)` from `@marko/run/router`. This integration is unverified here; test streaming, bindings, and asset serving before choosing it for an application.

Test a normal route, its trailing-slash variants, an unknown route, stylesheet links, and referenced assets under the local Cloudflare server. Recheck these paths before removing any redirect or 404 postprocessing.

## Sources

- [Marko Run plugin](https://markojs.com/docs/marko-run/vite-plugin.md)
- [Adapters](https://markojs.com/docs/marko-run/adapters.md)
- [Route types](https://markojs.com/docs/marko-run/typescript.md)
- [Core tags](https://markojs.com/docs/reference/core-tag.md)
- [Marko 6.5.0 release](https://github.com/marko-js/marko/releases/tag/%40marko/runtime-tags%406.5.0)
- [Marko 6.4.16 release](https://github.com/marko-js/marko/releases/tag/%40marko/runtime-tags%406.4.16)
- [Template checker](https://github.com/marko-js/language-server/tree/main/packages/type-check)
- [Marko formatter](https://github.com/marko-js/prettier)
- [UnoCSS extraction](https://unocss.dev/guide/extracting)
- [Cloudflare static routing](https://developers.cloudflare.com/workers/static-assets/routing/static-site-generation/)
