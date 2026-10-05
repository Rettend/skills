---
reviewed: 2026-10-05
review_after: 2026-11-05
---

# Compatibility notes

Check the relevant note when upgrading. Run its check against the new version and record the result before removing a workaround. Entries marked “Observed with” describe historical reports; their checks are intended to reproduce the behavior independently.

## Cloudflare config loading

With `cf@1.0.0-beta.12` and `@cloudflare/config@0.23.0`, the [configuration loader requires Node 22.18 or newer](https://developers.cloudflare.com/cf/projects/cloudflare-config/) and does not support Bun. Ordinary API commands can load the nearest config too.

Run config-loading tools under Node; use Node 24.11 or newer on the Node 24 line with Vite+. Keep Bun for packages and scripts. Share plain configuration-data modules with Bun scripts instead of importing the Cloudflare loader.

**Check for Bun support:** when the loader adds support, create an ESM fixture whose `cloudflare.config.ts` imports another `.ts` module and a `cf-worker` entrypoint. Run type generation and a local build with the CLI executing under Bun. Check that imported definitions, generated types, and build output match the Node path.

## Cloudflare and Vite+ test versions

[`@cloudflare/vitest-plugin@1.3.6`](https://registry.npmjs.org/%40cloudflare%2Fvitest-plugin/1.3.6) requires Vitest, runner, and snapshot packages at `^4.1.0`. [Vite+ 1.0.0 bundles Vitest 5.0.1](https://viteplus.dev/guide/vitest-v5).

Keep Worker tests on a compatible toolchain in a separate package, or retain a working Bun and Miniflare setup. Compiler-dependent UI tests can use Vite+ and Vitest. Scope dependency overrides so they preserve each runner's peer requirements.

**Check:** inspect the upgraded plugin's peers, then run a Worker fixture that reads and writes its bindings and storage with Vite+'s bundled Vitest. Combine the toolchains once that integration passes.

## TypeScript 7.0 compiler API

TypeScript `7.0.2` supplies native `tsc`, but TypeScript 7.0 has no JavaScript compiler API. [Microsoft's side-by-side setup](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) keeps `@typescript/typescript6` under the `typescript` alias for tools that import the old API, alongside a separate native compiler alias. See the dependency example in [toolchain setup](toolchain.md).

Keep framework-specific checks that use the compiler API, such as Svelte or Astro tooling, alongside native typechecking.

**Check:** identify each API consumer and its supported compiler version. When those consumers support a replacement API, remove the compatibility alias and run their lint, framework, and build checks.

## Solid 2 component tests

For Solid `2.0.0-rc.13` and compiler plugin `3.0.0-next.47`, DOM tests need Solid's JSX compiler and browser/development package conditions. [Solid's migration guide](https://v2.solidjs.com/migration/from-solid-1#update-tests) also requires assertions to account for staged writes and render cleanup.

Use the supported Solid plugin in the Vite+ and Vitest pipeline. Keep Bun-specific backend tests and SQLite fixtures on Bun, with non-overlapping test discovery. A custom loader that calls compiler-plugin internals ties the test setup to that implementation.

**Check before using another runner:** compile a component with a reactive value and event handler. Update it, flush staged writes, assert the DOM, then dispose it and check cleanup. Also verify initial loading, held async updates, and error recovery under development conditions.

## UnoCSS production output

Observed with Vite+ `1.0.0`, Solid `2.0.0-rc.13`, UnoCSS `66.10.5`, and Cloudflare Vite plugin `1.62.5`: a successful build reported a missing CSS plugin warning and produced undersized output. Separately, [UnoCSS's default pipeline extraction excludes plain `.ts` and `.js` files](https://unocss.dev/guide/extracting).

Keep UnoCSS before the Solid compiler, import `virtual:uno.css` in the browser entry, and ensure the client build emits and links its CSS. Include class maps outside the default extraction paths. Use complete static utility names or a safelist for dynamic choices.

**Check:** create a page that uses a utility from TSX, a utility from a `.ts` class map, a variant, a shortcut, and a reset rule. Build it with the affected plugins and inspect the emitted rules and the stylesheet link in the served HTML. This checks both extraction and client-build wiring.

## Import sorting and startup order

Observed with Oxfmt `0.70.0`: named imports moved across bare imports even with `sortSideEffects: false`. For startup modules whose evaluation order matters, disable import sorting only in the affected files.

**Check:** create `z-setup.js` and `a-app.js`, with each logging a distinct evaluation marker and the latter exporting a value. Import the setup module first as a bare import, followed by the named import from the app module. Format the entry with import sorting enabled and `sortSideEffects: false`, then execute it and compare the marker order. Restore sorting when the required order survives, and check that a second formatting pass is stable.

## Windows builder startup

Observed with `cf@1.0.0-beta.12` on Windows: spawning a delegated JavaScript builder through its shebang failed with `EFTYPE`. [cf delegates builds to the detected framework or installed builder](https://developers.cloudflare.com/cf/projects/#how-cf-runs-your-project).

For an affected setup, use a small repository wrapper that resolves the installed builder's executable and invokes it through Node. Resolve the executable from package metadata rather than hardcoding dependency-internal paths.

**Check:** use a configured Workers fixture with a matching cf and builder version on Windows. Run `cf build`, then compare it with direct Node execution of the resolved builder. Remove the wrapper when the normal CLI path produces the same output manifest and recorded mode.

## Older Cloudflare Vite plugins

Observed with `cf@1.0.0-beta.12` and Cloudflare Vite plugin `1.62.5`: the builder registry rejected that plugin version. The [current cf project integration](https://developers.cloudflare.com/cf/projects/) uses plugin 2.0 beta.

Use a matched cf and plugin release. A setup using plugin `1.62.5`, Wrangler `4.147.0`, and experimental new-config/build-output options needs an API review when moving to plugin 2.0 beta.

**Check:** build a configured fixture with the selected cf and plugin pair. Check `.cloudflare/output/v0/config.json`, the Worker bundle, client assets, and recorded mode before removing an older build adapter.

## Durable Object namespace migration

For `cf@1.0.0-beta.12` and config `0.23.0`, [the documented migration model](https://developers.cloudflare.com/cf/wrangler/reference/#convert-durable-object-migrations) uses `worker.exports` for live classes with matching `sqlite` or `legacy-kv` storage. `cf migrate` leaves this conversion to you. Already-applied renames and deletes stay out of the new exports map; tombstones describe pending lifecycle changes.

If an existing Wrangler deployment adapter preserves behavior the app relies on, keep it while comparing namespace identity, bindings, and variable handling, including any use of `keep_vars`. Derive both configurations from shared data. New projects use the exports model directly.

**Check:** compare generated metadata for each live class, storage type, binding, and variable. Use a separately authorized deployment to validate an existing namespace transition. Remove the adapter once the replacement preserves those behaviors.

## KV pagination metadata

Observed with `cf@1.0.0-beta.12`: remote KV-list output dropped the API's `result_info.cursor`. Use a pagination-aware Wrangler or API adapter for complete remote listings, with explicit account and namespace selection. Local Miniflare listings use `cursor` and `list_complete`, as described in [KV pagination](https://developers.cloudflare.com/kv/api/list-keys/#pagination).

**Check:** use `cf schema kv keys list` to find the selected version's pagination flags. List an existing test namespace with a page limit smaller than its key count through `cf kv keys list`, and inspect the JSON for a continuation cursor. Follow every page and confirm that all keys appear once. Include an adapter test for an empty page with a continuation cursor and a final page; an empty key array can still have a next page. Report missing or repeated cursors rather than treating them as completion.

## Local storage directories

With `cf@1.0.0-beta.12`, [local resource commands default to storage shared across projects](https://developers.cloudflare.com/cf/projects/#local-resource-data). The Vite plugin 2.0 beta dev server uses the project's `.cloudflare/state` directory. `--persist-to <DIRECTORY>` makes local CLI commands use `<DIRECTORY>/v3`.

Pass the same persistence root to development, local migrations, seeders, and maintenance tools. Select local or remote separately from the account and target. Keep verification data in a disposable local directory.

**Check:** write a marker through the local administration command and read it through the local Worker, then reverse the direction. Include transactions, empty KV values, and pagination if the application uses them. Keep failures local so a path mismatch cannot turn into a remote operation.

## Adding a compatibility note

Record the affected versions, a public source or standalone reproduction, the workaround, and a check for removing it. When a fix passes that check, record the first working version and remove the obsolete workaround and guidance together.
