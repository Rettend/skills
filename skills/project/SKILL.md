---
name: Project
description: Preferred project stack, current versions, important API changes, and links to docs, agent skills, and release notes. Covers Bun, Solid 2, Marko 6, Vite+, Oxlint/Oxfmt, TypeScript 7, UnoCSS, Cloudflare, Gau, Pi Agent Core, models.dev, OpenCode V2, and GitButler. Use when choosing tools, adding auth or AI, upgrading, or looking up current APIs.
reviewed: 2026-10-05
review_after: 2026-11-05
---

# Project stack and resources

Use Bun for packages and scripts, Solid 2 or Marko 6 for applications, Gau for auth, and Pi Agent Core for application agents. Versions below were reviewed on **2026-10-05**. Open the resources relevant to the task; the linked references cover integration details and [compatibility issues](references/gotchas.md).

## Applications

### Solid 2 RC13 and Router 2 next.35

`solid-js` and `@solidjs/web` **2.0.0-rc.13**, `@solidjs/vite-plugin` **3.0.0-next.47**, and `@solidjs/router` **2.0.0-next.35**. Solid 2 adds staged reactive updates, async computations, and start mode in the Vite plugin. Router 2 uses `createRouter` and route objects. These packages replace Solid 1 APIs; released SolidStart 2 still uses Solid 1.

[Docs index](https://v2.solidjs.com/llms.txt) · [Cheatsheet](https://github.com/solidjs/solid/blob/next/packages/solid/CHEATSHEET.md) · [Templates](https://github.com/solidjs/templates/tree/main/solid-v2) · [Router 2 guide](https://v2.solidjs.com/routing/solid-router) · [RC13 release](https://github.com/solidjs/solid/releases/tag/solid-js%402.0.0-rc.13) · [Router next.35 release](https://github.com/solidjs/solid-router/releases/tag/v2.0.0-next.35).

Load `solid2` when installed. Upstream also provides [reactivity diagnostics](https://github.com/solidjs/solid/tree/next/packages/solid/skills/reactivity-diagnostics) and [diagnostics agent guidance](https://github.com/solidjs/solid/tree/next/packages/diagnostics/skills/agent-loops). Read [integration notes](references/solid.md) for package coordination, start mode, and migration links.

### Marko 6.4.1 and Marko Run 0.11.13

Marko 6 uses tag variables and compiler-managed reactivity, with streaming server rendering and resumability: the browser continues from server-rendered state. Marko Run adds file routes, layouts, handlers, and adapters. Use **`@marko/vite` 6.1.13** with Vite 8; the static adapter is **2.0.10**.

[Docs index](https://markojs.com/llms.txt) · [Marko Run docs](https://markojs.com/docs/marko-run/getting-started.md) · [Best-practices skill](https://github.com/marko-js/marko/tree/main/skills/marko-best-practices) · [5-to-6 migration skill](https://github.com/marko-js/marko/tree/main/skills/marko-5-to-6-migration) · [6.4.1 release](https://github.com/marko-js/marko/releases/tag/%40marko/runtime-tags%406.4.1) · [Integration notes](references/marko.md).

## Toolchain

### Bun 1.4.2

Bun 1.4 adds parallel test execution, a global package store, and more built-in APIs, including image processing and Markdown. Use its workspace catalogs to share package versions. Run Node-only tools with **Node 24.11+ on the Node 24 line**.

[Docs index](https://bun.com/llms.txt) · [Workspaces](https://bun.com/docs/pm/workspaces.md) · [Catalogs](https://bun.com/docs/pm/catalogs.md) · [TypeScript 6 and 7](https://bun.com/docs/typescript-6.md) · [1.4 changes](https://bun.com/blog/bun-v1.4) · [1.4.2 release](https://github.com/oven-sh/bun/releases/tag/bun-v1.4.2).

### Vite+ 1.0.0, Vite 8.3.1, and Vitest 5.0.1

Vite+ brings development, builds, tests, linting, and formatting under `vp`, with coordinated tool versions. Its Vite 8 build pipeline uses Rolldown. Import config from `vite-plus` and test APIs from `vite-plus/test`; framework build commands such as `marko-run build` still own their framework-specific steps.

[Docs index](https://viteplus.dev/llms.txt) · [Agent instructions](https://github.com/voidzero-dev/vite-plus/blob/main/packages/cli/AGENTS.md) · [Migration guide](https://viteplus.dev/guide/migrate.md) · [Vitest 5 changes](https://viteplus.dev/guide/vitest-v5) · [1.0 release](https://github.com/voidzero-dev/vite-plus/releases/tag/v1.0.0) · [Integration notes](references/toolchain.md).

### Oxlint 1.85.0 and Oxfmt 0.70.0

These are the versions bundled with Vite+ 1.0. Oxlint supports ESLint-compatible JavaScript plugins in alpha. Oxfmt handles formatting and import sorting; Marko templates still use `prettier-plugin-marko` **4.1.3**.

[Oxlint plugins](https://oxc.rs/docs/guide/usage/linter/js-plugins.html) · [Oxfmt language support](https://oxc.rs/docs/guide/usage/formatter/language-support.html) · [Oxlint release](https://github.com/oxc-project/oxc/releases/tag/oxlint_v1.85.0) · [Oxfmt release](https://github.com/oxc-project/oxc/releases/tag/oxfmt_v0.70.0) · [Marko formatter](https://github.com/marko-js/prettier) · [Integration notes](references/toolchain.md#lint-format-and-utility-css).

### TypeScript 7.0.2

TypeScript 7 provides the native `tsc` compiler. Version 7.0 has no JavaScript compiler API, so tools that use that API still need a compatible TypeScript 6 dependency. Marko's template checker **3.2.1** uses TypeScript **6.0.3** separately.

[7.0 release notes](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/) · [Compiler source](https://github.com/microsoft/typescript-go) · [Side-by-side setup](references/toolchain.md#typechecks-and-tests) · [Marko typechecker](https://github.com/marko-js/language-server/tree/main/packages/type-check).

### UnoCSS 66.10.5

Use UnoCSS for generated utility CSS in Solid and Marko. The 66.10.5 patch updates inspector authentication. For build integration, include class maps in extraction and keep utility names complete.

[Vite integration](https://unocss.dev/integrations/vite) · [Extraction](https://unocss.dev/guide/extracting) · [Utility lookup](https://unocss.dev/interactive/) · [66.10.5 release](https://github.com/unocss/unocss/releases/tag/v66.10.5) · [CSS compatibility notes](references/gotchas.md#unocss-production-output).

## Cloudflare

### cf 1.0.0-beta.12 and typed config 0.23.0

The new CLI uses `cloudflare.config.ts`, typed bindings, and `worker.exports` for Durable Objects. Vite integration uses the **2.0 beta** plugin; the reviewed build is **2.0.0-beta.sha-52b0dc0e9**. Config loading runs under Node.

[Docs index](https://developers.cloudflare.com/cf/llms.txt) · [Typed config](https://developers.cloudflare.com/cf/projects/cloudflare-config/) · [Coding-agent guide](https://developers.cloudflare.com/cf/agents/index.md) · [Official skill](https://github.com/cloudflare/skills/tree/main/skills/cloudflare) · [cf beta.12 release](https://github.com/cloudflare/cf/releases/tag/cf%401.0.0-beta.12) · [Config 0.23.0 release](https://github.com/cloudflare/workers-sdk/releases/tag/%40cloudflare/config%400.23.0) · [Integration notes](references/cloudflare.md).

## Auth and AI

### Gau 1.7.0

Version 1.7 adds ChatGPT sign-in. Gau supports Solid 2 and Marko integrations; its native Tauri plugin also provides ChatGPT account access for local apps.

[Docs index](https://gau.rettend.me/llms.txt) · [Solid 2](https://gau.rettend.me/integrations/solidstart/) · [Marko](https://gau.rettend.me/integrations/marko.md) · [ChatGPT](https://gau.rettend.me/providers/chatgpt/) · [1.7 release](https://github.com/Rettend/gau/releases/tag/v1.7.0) · [Auth notes](references/auth.md).

### Pi Agent Core and Pi AI 1.0.3

Use `@earendil-works/pi-agent-core` and `@earendil-works/pi-ai` for agent loops and provider access. Pi 1.0 separates the agent loop from durable sessions, which moved to `@earendil-works/pi-durable`. Current APIs use a model registry and support streaming, tools, steering, and cancellation.

[Agent API](https://github.com/earendil-works/pi/tree/main/packages/agent) · [Provider API](https://github.com/earendil-works/pi/tree/main/packages/ai) · [Examples](https://github.com/earendil-works/pi/tree/main/packages/agent/examples) · [Changelog](https://github.com/earendil-works/pi/blob/main/packages/agent/CHANGELOG.md) · [AI notes](references/ai.md).

### models.dev and Workers AI

models.dev is a continuously updated catalog. Its API now separates provider-specific and underlying-model metadata, with `?type=decision` for decision models. Workers AI offers **Clef 27B** and **Clef Flash 9B** for typed questions, classification, and scoring.

[Catalog API](https://github.com/sst/models.dev#api) · [Decision catalog](https://models.dev/api.json?type=decision) · [Clef](https://developers.cloudflare.com/workers-ai/models/clef/) · [Clef Flash](https://developers.cloudflare.com/workers-ai/models/clef-flash/) · [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/) · [AI notes](references/ai.md).

### OpenCode V2

Use the built-in `opencode` skill for V2 APIs. V2 provides a service client, an embedded SDK, and live plugin transforms and hooks for models, tools, skills, and sessions. The reviewed service version is **2.0.22**.

[V2 docs index](https://opencode.ai/v2/llms.txt) · [Client](https://opencode.ai/v2/docs/build/client) · [SDK](https://opencode.ai/v2/docs/build/sdk) · [Plugins](https://opencode.ai/v2/docs/build/plugins) · [Skills](https://opencode.ai/v2/docs/skills) · [Integration notes](references/opencode.md).

## Version control

### GitButler 0.22.3

Use `but` for writes in GitButler-managed repositories and load the installed GitButler skill for commands. The 0.22.3 patch fixes forge authentication, PR error messages, and committer identity handling.

[CLI docs](https://docs.gitbutler.com/cli-guides/installation) · [Official agent skill](https://github.com/gitbutlerapp/gitbutler/tree/master/crates/but/skill) · [0.22.3 release](https://github.com/gitbutlerapp/gitbutler/releases/tag/release/0.22.3).
