---
reviewed: 2026-11-18
review_after: 2026-12-02
---

# Toolchain setup

Use Bun for packages and scripts. Let Vite+ manage compatible versions of Vite, Vitest, Oxlint, Oxfmt, and tsrs. Keep application plugins in the app config, and keep repository-wide lint and formatting independent of credentials and application assets.

## Package and runtime versions

- Vite+ `1.7.0` bundles Vite `8.3.8`, Vitest `5.1.0`, Oxlint `1.94.0`, Oxfmt `0.79.0`, and tsrs `7.1.0-beta.tsrs2`. Its Vite dependency is aliased to `@voidzero-dev/vite-plus-core@8.3.8000`; the alias version now encodes the bundled Vite version, not the Vite+ version.
- TypeScript `7.0.2`, Bun `1.4.4`, and UnoCSS `66.13.0` are the current stable releases at the 2026-11-18 review.
- Vite+ supports Node `^22.18.0 || ^24.11.0 || >=26.0.0`. cf 1.0 RC requires `^22.23.0 || ^24.22.0 || ^26.12.0`, so use Node **24.22 or newer on the Node 24 line** when a project uses both. Bun handles packages and scripts. Pin both runtimes in local tooling and CI.

Read [compatibility notes](gotchas.md) for version-specific workarounds.

## Set up or migrate Vite+

1. For a new app, use `defineConfig` from `vite-plus` and commands such as `vp dev`, `vp build`, `vp check`, and `vp test`. Libraries use `vp pack`.
2. Before migrating a project that does not use Vite+, establish a working Vite 8+ and Vitest 4.1+ baseline, where those tools are used.
3. Invoke the target-version migrator from the workspace root. Keep the original manifests, lockfile, and installed packages until it identifies the source runner; do not install the target dependencies first.
4. Read the target CLI's migration help and resolve its blockers and manual-review items. For an existing Vite+ project, `vp migrate` updates `vite-plus`, the Vite alias, and the Vitest pin together; `--full` repeats project setup.
5. Keep generated Vitest compatibility settings for the first validation. Remove them individually only after the same test set, coverage policy, and relevant browser checks pass.
6. Run `vp check --fix --continue-on-error` and review the changes. `vp check --fix-dangerously` also applies fixes that can change behavior; run it only when asked, and review the diff.

If you update versions by hand or with a dependency bot, read the alias with `npm view vite-plus@1.7.0 dependencies.vite`. A Bun workspace can share versions through a catalog:

```json
{
  "catalog": {
    "vite": "npm:@voidzero-dev/vite-plus-core@8.3.8000",
    "vite-plus": "1.7.0",
    "vitest": "5.1.0"
  }
}
```

Because the alias reports Vite 8.3.8, plugins whose `vite` peer range includes it now pass peer checks, and Bun projects that declare only `vite-plus` install one copy of Vite. Add `vite` or `vitest` overrides only when the dependency graph still contains a second copy, and use a global Vitest override only when every affected test integration supports that version. Give a package with incompatible peers its own versions or a targeted allowance, keep legacy Vite 6 integrations outside the Vite override, and inspect the resulting dependency graph.

Use supported `vite-plus/test*` entries for test imports. Type augmentations still target upstream module names such as `vitest`. Match coverage and test UI packages to the bundled runner.

## Typechecks and tests

`vp check` runs formatting, linting, and type checking. Enable type-aware rules and type checking in the lint config:

```ts
import { defineConfig } from 'vite-plus'

export default defineConfig({
  lint: { options: { typeAware: true, typeCheck: true } },
})
```

The type checker is tsrs, which targets TypeScript 7.1 beta, so diagnostics can differ from `tsc` 7.0.2. It has no language server or compiler API. Keep `tsc` or framework checks where the project relies on declaration emit or their exact diagnostics, and compare both outputs when switching CI.

`bun check` (Bun 1.4.3+, faster in 1.4.4) is a port of TypeScript 7.0 that reads `tsconfig.json`. It does not emit JavaScript or declarations and has no language server. Consider it for Bun-only projects without Vite+, after comparing its diagnostics with the project's current checker. Do not add it as a second check to Vite+ projects by default.

TypeScript 7.0 supplies native `tsc` but no JavaScript compiler API. For plugins that still import that API, use Microsoft's side-by-side pattern:

```json
{
  "devDependencies": {
    "@typescript/native": "npm:typescript@7.0.2",
    "typescript": "npm:@typescript/typescript6@6.0.2"
  }
}
```

Keep this alias until each consumer has a supported replacement; tsrs and `bun check` do not replace it. Keep Marko's template checker on the TypeScript version it supports. Review explicit `types`, `rootDir`, side-effect import declarations, and removed `baseUrl` settings. Run framework-specific checks such as Svelte or Astro tooling alongside `vp check`.

Compile Solid component tests through its Vite plugin. Keep suites that depend on Bun APIs on Bun. Have the root test script call both runners, with separate test discovery and coverage paths.

## Lint, format, and utility CSS

- Port the lint rules the project uses. Oxlint's ESLint-compatible JS plugins are alpha; custom parsers and type-aware JS-plugin rules are unsupported.
- For Solid 2, inspect `eslint-plugin-solid/configs/v2`. Check whether each UnoCSS rule supports Solid JSX; some rules are Vue-specific.
- `@unocss/eslint-plugin` 66.13 can run as an Oxlint JS plugin. Before removing an ESLint step, run both on a sample and compare the reported problems.
- Keep lint read-only and formatting explicit. Check import sorting around CSS resets and startup imports. Use UnoCSS-aware rules for class ordering rather than Oxfmt's Tailwind sorter.
- Install matching UnoCSS packages, add `UnoCSS()` before the Solid compiler, and import `virtual:uno.css` in the browser entry. Use `@solidjs/vite-plugin` in place of the Solid 1 plugin shown in UnoCSS's example.
- Include `.ts` and `.js` class maps explicitly in extraction. Use complete static utility names or a safelist. Check that production output contains the generated CSS and that the HTML links it.

## Version control

Use `but` for version-control writes and the installed GitButler skill for syntax. Since 0.23.0, GitButler works in any repository on an ordinary branch, with no setup step; `but setup` is gone, and `but init` replaces only `but setup --init`. It switches to `gitbutler/workspace` only while several branches are applied.

- `but status` lists worktrees, including ones created by other tools, and `but worktree` creates, archives, restores, and removes them. Worktrees that existed before the upgrade start archived.
- `but land` is now `but merge`, `zz` is now `@`, and `but review` is replaced by `but pr`.
- Discarding changes inside a worktree cannot be undone in 0.23. Do not promise undo for destructive operations.

See [OpenCode](opencode.md) for scripted runs in worktrees.

## Upgrade checks

Check publisher metadata at `https://registry.npmjs.org/<encoded-package>/<version>`, inspect `bun pm ls --all`, and confirm Node and Bun versions. Run the project's typechecks, runner-specific tests, lint, and application or library builds with its existing coverage policy.

Sources: [Vite+ 1.7.0 release](https://github.com/voidzero-dev/vite-plus/releases/tag/v1.7.0), [Vite+ 1.7.0 metadata](https://registry.npmjs.org/vite-plus/1.7.0), [lint](https://viteplus.dev/guide/lint), [check](https://viteplus.dev/guide/check), [upgrade](https://viteplus.dev/guide/upgrade-project), [migration](https://viteplus.dev/guide/migrate), [Bun 1.4.3](https://bun.com/blog/bun-v1.4.3), [Bun 1.4.4](https://bun.com/blog/bun-v1.4.4), [TypeScript 7](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/), [Oxlint plugins](https://oxc.rs/docs/guide/usage/linter/js-plugins.html), [UnoCSS 66.13.0](https://github.com/unocss/unocss/releases/tag/v66.13.0), [UnoCSS extraction](https://unocss.dev/guide/extracting), [UnoCSS Vite](https://unocss.dev/integrations/vite), [GitButler 0.23.0](https://github.com/gitbutlerapp/gitbutler/releases/tag/release/0.23.0).
