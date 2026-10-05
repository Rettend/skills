---
reviewed: 2026-10-05
review_after: 2026-11-05
---

# Toolchain setup

Use Bun for packages and scripts. Let Vite+ manage compatible versions of Vite, Vitest, Oxlint, and Oxfmt. Keep application plugins in the app config, and keep repository-wide lint and formatting independent of credentials and application assets.

## Package and runtime versions

- Vite+ `1.0.0` bundles Vite `8.3.1`, Vitest `5.0.1`, Oxlint `1.85.0`, and Oxfmt `0.70.0`. Its Vite dependency is aliased to `@voidzero-dev/vite-plus-core@1.0.0`.
- TypeScript `7.0.2` and UnoCSS `66.10.5` were the stable versions at the 2026-10-05 review.
- Vite+ supports Node `^22.18.0 || ^24.11.0 || >=26.0.0`. Use Node **24.11.0 or newer on the Node 24 line** for these CLIs; Bun handles packages and scripts. Pin both runtimes in local tooling and CI.

Read [compatibility notes](gotchas.md) for version-specific workarounds.

## Set up or migrate Vite+

1. For a new app, use `defineConfig` from `vite-plus` and commands such as `vp dev`, `vp build`, `vp lint`, `vp fmt --check`, and `vp test`. Libraries use `vp pack`.
2. Before migrating a project that does not use Vite+, establish a working Vite 8+ and Vitest 4.1+ baseline, where those tools are used.
3. Invoke the target-version migrator from the workspace root. Keep the original manifests, lockfile, and installed packages until it identifies the source runner; do not install the target dependencies first.
4. Read the target CLI's migration help and resolve its blockers and manual-review items. Use the default upgrade flow for an existing Vite+ project; `--full` repeats project setup.
5. Keep generated Vitest compatibility settings for the first validation. Remove them individually only after the same test set, coverage policy, and relevant browser checks pass.

A Bun workspace can share versions through a catalog:

```json
{
  "catalog": {
    "vite": "npm:@voidzero-dev/vite-plus-core@1.0.0",
    "vite-plus": "1.0.0",
    "vitest": "5.0.1"
  },
  "overrides": { "vite@>=8": "catalog:", "vitest": "catalog:" }
}
```

Use the global Vitest override when every affected test integration supports that version. An isolated Worker runner with different peers needs its own versions. Keep legacy Vite 6 integrations outside the Vite override and inspect the resulting dependency graph.

Use supported `vite-plus/test*` entries for test imports. Type augmentations still target upstream module names such as `vitest`. Match coverage and test UI packages to the bundled runner.

## Typechecks and tests

TypeScript 7.0 supplies native `tsc` but no JavaScript compiler API. For plugins that still import that API, use Microsoft's side-by-side pattern:

```json
{
  "devDependencies": {
    "@typescript/native": "npm:typescript@7.0.2",
    "typescript": "npm:@typescript/typescript6@6.0.2"
  }
}
```

Review explicit `types`, `rootDir`, side-effect import declarations, and removed `baseUrl` settings. Run framework-specific checks such as Svelte or Astro tooling alongside `vp check`.

Compile Solid component tests through its Vite plugin. Keep suites that depend on Bun APIs on Bun. Have the root test script call both runners, with separate test discovery and coverage paths.

## Lint, format, and utility CSS

- Port the lint rules the project uses. Oxlint's ESLint-compatible JS plugins are alpha; custom parsers and type-aware JS-plugin rules are unsupported.
- For Solid 2, inspect `eslint-plugin-solid/configs/v2`. Check whether each UnoCSS rule supports Solid JSX; some rules are Vue-specific.
- Keep lint read-only and formatting explicit. Check import sorting around CSS resets and startup imports. Use UnoCSS-aware rules for class ordering rather than Oxfmt's Tailwind sorter.
- Install matching UnoCSS packages, add `UnoCSS()` before the Solid compiler, and import `virtual:uno.css` in the browser entry. Use the selected Solid 2 plugin in place of the Solid 1 plugin shown in UnoCSS's example.
- Include `.ts` and `.js` class maps explicitly in extraction. Use complete static utility names or a safelist. Check that production output contains the generated CSS and that the HTML links it.

## Version control

In a GitButler-managed repository, use `but` for version-control writes and the installed GitButler skill for syntax. Use `but diff` to inspect selected changes and `but status` to check branch placement. Run `but setup` when adopting GitButler for a repository.

## Upgrade checks

Check publisher metadata at `https://registry.npmjs.org/<encoded-package>/<version>`, inspect `bun pm ls --all`, and confirm Node and Bun versions. Run the project's typechecks, runner-specific tests, lint, and application or library builds with its existing coverage policy.

Sources: [Vite+ 1 metadata](https://registry.npmjs.org/vite-plus/1.0.0), [published package and bundled versions](https://registry.npmjs.org/vite-plus/-/vite-plus-1.0.0.tgz), [migration](https://viteplus.dev/guide/migrate), [Vitest 5](https://viteplus.dev/guide/vitest-v5), [TypeScript 7](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/), [Oxlint plugins](https://oxc.rs/docs/guide/usage/linter/js-plugins.html), [UnoCSS extraction](https://unocss.dev/guide/extracting), [UnoCSS Vite](https://unocss.dev/integrations/vite), [GitButler setup](https://docs.gitbutler.com/cli-guides/installation).
