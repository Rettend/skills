---
name: Project
description: Preferred project stack, current versions, important API changes, and links to docs, agent skills, and release notes. Covers Bun, Solid 2, Solid Primitives, UI SDK, Marko 6, Vite+, Oxlint/Oxfmt, TypeScript 7, UnoCSS, Cloudflare, Gau, OpenCode V2, models.dev, Workers AI, Baku for headless Blender, and GitButler. Use when choosing tools, adding auth or AI, upgrading, or looking up current APIs.
reviewed: 2026-11-18
review_after: 2026-12-02
---

# Project stack and resources

Use Bun for packages and scripts, Solid 2 or Marko 6 for applications, Gau for auth, and OpenCode for application agents. Versions below were checked against package registries and release notes on **2026-11-18**; that does not mean every combination has been tested together. Open the resources relevant to the task; the linked references cover integration details and [compatibility issues](references/gotchas.md).

## Applications

### Solid 2.0 and Router 2.0

`solid-js` and `@solidjs/web` **2.0.1**, `@solidjs/vite-plugin` **3.0.1**, and `@solidjs/router` **2.0.0** are stable. Solid 2 adds async values in the reactive graph, staged updates, server functions in core, and development diagnostics with stable codes and source locations. Router 2 uses `createRouter`, route objects, and plain anchors. SolidStart is retired; use the Vite plugin's start mode when the app needs a server.

[Docs index](https://v2.solidjs.com/llms.txt) · [Cheatsheet](https://github.com/solidjs/solid/blob/next/packages/solid/CHEATSHEET.md) · [Templates](https://github.com/solidjs/templates/tree/main/solid-v2) · [Router 2 guide](https://v2.solidjs.com/routing/solid-router) · [2.0 announcement](https://www.solidjs.com/blog/solid-2-0-the-long-hold/) · [Router 2.0 release](https://github.com/solidjs/solid-router/releases/tag/v2.0.0) · [Plugin 3.0 release](https://github.com/solidjs/solid-vite-plugin/releases/tag/%40solidjs/vite-plugin%403.0.0).

**Libraries.** [Solid Primitives 2](https://primitives.solidjs.community) provides about 100 reactive packages for browser APIs, inputs, storage, scheduling, and more. Each package got a new major for Solid 2; `fetch` and `resource` still require Solid 1. [UI SDK](https://ui-sdk.dev/docs/solid) (`@ui-sdk/solid` with `@ui-sdk/core`, **0.1.0-beta.10**) is Vercel's unstyled, accessible component and behavior library, with Solid 2, React, Vue, Svelte, and Web Components adapters. It is in beta. Check both before writing your own focus, popup, listbox, or browser-API code; see [library notes](references/solid.md#libraries).

Load `solid2` when installed. Upstream also provides [reactivity diagnostics](https://github.com/solidjs/solid/tree/next/packages/solid/skills/reactivity-diagnostics) and [diagnostics agent guidance](https://github.com/solidjs/solid/tree/next/packages/diagnostics/skills/agent-loops). Read [integration notes](references/solid.md) for package coordination, start mode, and migration.

### Marko 6.5 and Marko Run 0.11.17

Marko 6 uses tag variables and compiler-managed reactivity, with streaming server rendering and resumability: the browser continues from server-rendered state. Marko Run adds file routes, layouts, handlers, and adapters. **6.5.0** was released on 2026-11-18 and adds `Marko.TemplateOf`; 6.4.16 is the previous patch. Use **`@marko/vite` 6.1.14** with Vite 8; the static adapter is **2.0.11**.

[Docs index](https://markojs.com/llms.txt) · [Marko Run docs](https://markojs.com/docs/marko-run/getting-started.md) · [Best-practices skill](https://github.com/marko-js/marko/tree/main/skills/marko-best-practices) · [5-to-6 migration skill](https://github.com/marko-js/marko/tree/main/skills/marko-5-to-6-migration) · [6.5.0 release](https://github.com/marko-js/marko/releases/tag/%40marko/runtime-tags%406.5.0) · [Integration notes](references/marko.md).

## Toolchain

### Bun 1.4.4

Bun 1.4 adds parallel test execution, a global package store, and more built-in APIs. Since 1.4.3, `bun check` type-checks a project from its `tsconfig.json` without emitting files; 1.4.4 makes it faster and adds `bun fmt`. In Vite+ projects, keep `vp check` as the default. Use workspace catalogs to share package versions.

[Docs index](https://bun.com/llms.txt) · [Workspaces](https://bun.com/docs/pm/workspaces.md) · [Catalogs](https://bun.com/docs/pm/catalogs.md) · [TypeScript 6 and 7](https://bun.com/docs/typescript-6.md) · [1.4.3 release](https://bun.com/blog/bun-v1.4.3) · [1.4.4 release](https://bun.com/blog/bun-v1.4.4).

### Vite+ 1.7.0, Vite 8.3.8, and Vitest 5.1.0

Vite+ brings development, builds, tests, linting, and formatting under `vp`, with coordinated tool versions. `vp check` runs formatting, type-aware linting, and type checking; type checks now use **tsrs**, a Rust port of TypeScript 7 that targets 7.1 beta. The Vite alias version now encodes the bundled Vite version: `vite-plus@1.7.0` uses `@voidzero-dev/vite-plus-core@8.3.8000`. Use `vp migrate` to update both.

[Docs index](https://viteplus.dev/llms.txt) · [Agent instructions](https://github.com/voidzero-dev/vite-plus/blob/main/packages/cli/AGENTS.md) · [Upgrade guide](https://viteplus.dev/guide/upgrade-project) · [Lint and type checks](https://viteplus.dev/guide/lint) · [1.7.0 release](https://github.com/voidzero-dev/vite-plus/releases/tag/v1.7.0) · [Integration notes](references/toolchain.md).

### Oxlint 1.94.0 and Oxfmt 0.79.0

These are the versions bundled with Vite+ 1.7.0; use the bundled tools rather than separate installs. Oxlint supports ESLint-compatible JavaScript plugins in alpha. Oxfmt handles formatting and import sorting; Marko templates still use `prettier-plugin-marko` **4.1.5**.

[Oxlint plugins](https://oxc.rs/docs/guide/usage/linter/js-plugins.html) · [Oxfmt language support](https://oxc.rs/docs/guide/usage/formatter/language-support.html) · [Marko formatter](https://github.com/marko-js/prettier) · [Integration notes](references/toolchain.md#lint-format-and-utility-css).

### TypeScript 7.0.2

TypeScript 7 provides the native `tsc` compiler. Version 7.0 has no JavaScript compiler API, so tools that use that API still need a compatible TypeScript 6 dependency. tsrs and `bun check` do not provide that API either. Marko's template checker **3.2.4** uses TypeScript **^6.0.3** separately.

[7.0 release notes](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) · [Compiler source](https://github.com/microsoft/typescript-go) · [Side-by-side setup](references/toolchain.md#typechecks-and-tests) · [Marko typechecker](https://github.com/marko-js/language-server/tree/main/packages/type-check).

### UnoCSS 66.13.0

Use UnoCSS for generated utility CSS in Solid and Marko. 66.13 lets `@unocss/eslint-plugin` run as an Oxlint JS plugin; see [lint notes](references/toolchain.md#lint-format-and-utility-css). For build integration, include class maps in extraction and keep utility names complete, then check the production CSS.

[Vite integration](https://unocss.dev/integrations/vite) · [Extraction](https://unocss.dev/guide/extracting) · [Utility lookup](https://unocss.dev/interactive/) · [66.13.0 release](https://github.com/unocss/unocss/releases/tag/v66.13.0) · [CSS compatibility notes](references/gotchas.md#unocss-production-output).

### Baku 0.6.0 for headless Blender

Use [Baku](https://github.com/anomalyco/baku) (`ba`) for Blender work. It keeps Blender 5.3 running per named session, runs Psychoscript (bpy-style JavaScript, no Python), rolls a failed `script.run` back automatically, and has named snapshots. 0.6.0 adds a Windows x64 build next to Linux x64 and Apple silicon Macs. Install the skill it ships in `<install>/current/skills/baku`, and use `ba guide` and `ba describe <command>` for the installed version.

Check a new install with `ba --session setup session.ping`, then `ba --session setup session.shutdown`. `session.reset` gives an empty scene with no camera, so add one before `render.frame`. Workbench, EEVEE and GPU Cycles run in a separate renderer that needs Vulkan on Windows and Linux. If it can't start, `render.frame` fails with `No GPU backend could be initialised` and `session.info` shows the reason under `gpu.reason`. Cycles with `device: 'CPU'` still works.

## Cloudflare

### cf 1.0 RC, typed config 1.0 RC, and Vite plugin 2.0 RC

Use the release candidates together: `cf@1.0.0-rc.1`, `@cloudflare/config@1.0.0-rc.1`, and `@cloudflare/vite-plugin@2.0.0-rc.1`. They are not stable 1.0 releases. The new CLI uses `cloudflare.config.ts`, typed bindings, and `worker.exports` for Durable Objects. Builds now write **Build Output v1** to `.cloudflare/output/v1/`, and cf rejects older v0 output, so rebuild before deploying. cf now runs the project's own `vite` or `vp` command.

[Docs index](https://developers.cloudflare.com/cf/llms.txt) · [Typed config](https://developers.cloudflare.com/cf/projects/cloudflare-config/) · [Coding-agent guide](https://developers.cloudflare.com/cf/agents/index.md) · [Official skill](https://github.com/cloudflare/skills/tree/main/skills/cloudflare) · [cf RC.0 release](https://github.com/cloudflare/cf/releases/tag/cf%401.0.0-rc.0) · [cf RC.1 release](https://github.com/cloudflare/cf/releases/tag/cf%401.0.0-rc.1) · [Integration notes](references/cloudflare.md).

## Auth and AI

### Gau 1.7.2

Version 1.7 adds ChatGPT sign-in. 1.7.1 exposes client session errors and supports cross-origin Solid auth; 1.7.2 recovers expired sessions without overwriting a newer login. Gau supports Solid 2 and Marko integrations; its native Tauri plugin also provides ChatGPT account access for local apps.

[Docs index](https://gau.rettend.me/llms.txt) · [Solid 2](https://gau.rettend.me/integrations/solidstart/) · [Marko](https://gau.rettend.me/integrations/marko.md) · [ChatGPT](https://gau.rettend.me/providers/chatgpt/) · [1.7.2 release](https://github.com/Rettend/gau/releases/tag/v1.7.2) · [Auth notes](references/auth.md).

### OpenCode V2 for application agents

Build application agents on OpenCode. Use `@opencode/sdk` to run it inside the application, or `@opencode/client` to control a running service. OpenCode provides agents, models, tools, skills, permissions, sessions, events, and plugin hooks, so do not add a separate agent loop. Use the built-in `opencode` skill for V2 APIs. The reviewed release is **2.3.2**.

[V2 docs index](https://opencode.ai/v2/llms.txt) · [SDK](https://opencode.ai/v2/docs/build/sdk) · [Client](https://opencode.ai/v2/docs/build/client) · [Plugins](https://opencode.ai/v2/docs/build/plugins) · [Skills](https://opencode.ai/v2/docs/skills) · [2.3.2 release](https://github.com/anomalyco/opencode/releases/tag/v2.3.2) · [Integration notes](references/opencode.md).

### models.dev and Workers AI

models.dev adds model metadata such as capabilities, limits, and prices; OpenCode's provider registry decides which models an account can use. Workers AI offers **Clef Flash**, **Clef**, and **Clef Omni** for typed questions, classification, and scoring. Cloudflare's Web Search API is in open beta.

[Catalog API](https://github.com/sst/models.dev#api) · [Decision catalog](https://models.dev/api.json?type=decision) · [Clef Flash](https://developers.cloudflare.com/workers-ai/models/clef-flash/) · [Clef Omni](https://developers.cloudflare.com/workers-ai/models/clef-omni/) · [Web Search API](https://developers.cloudflare.com/web-search/how-to-use/) · [AI notes](references/ai.md).

## Version control

### GitButler 0.23.4

Use `but` for writes and load the installed GitButler skill for commands. Since 0.23.0, GitButler works in any Git repository on an ordinary branch and sees worktrees created by other tools; it switches to `gitbutler/workspace` only while several branches are applied. `but setup` is gone, and `but land` is now `but merge`.

[CLI docs](https://docs.gitbutler.com/cli-guides/installation) · [Official agent skill](https://github.com/gitbutlerapp/gitbutler/tree/master/crates/but/skill) · [0.23.0 release](https://github.com/gitbutlerapp/gitbutler/releases/tag/release/0.23.0) · [0.23.4 release](https://github.com/gitbutlerapp/gitbutler/releases/tag/release/0.23.4).
