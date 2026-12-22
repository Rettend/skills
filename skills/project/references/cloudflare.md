---
reviewed: 2026-11-18
review_after: 2026-12-02
---

# Cloudflare Workers configuration

Choose `cf` for a new typed Workers project. An existing Wrangler project can use `cf` for account and resource commands before migrating. Keep Wrangler project commands until its configuration is converted.

## Package and runtime versions

- Use the release candidates as one set: `cf@1.0.0-rc.1`, `@cloudflare/config@1.0.0-rc.1`, and `@cloudflare/vite-plugin@2.0.0-rc.1`. They are on `rc` tags; the plugin's and config's `latest` tags still point to `1.70.0` and `0.32.1`. Install the RC versions explicitly, and do not mix them with beta builds or v0 build output. The config package says its API is not yet stable for external use.
- cf's `dev`, `build`, `deploy`, and `previews deploy` require Vite plugin `2.0.0-rc.0` or newer. The plugin accepts Vite 7 and 8.
- cf 1.0 RC requires Node `^22.23.0 || ^24.22.0 || ^26.12.0`. Config loading does not support Bun. Bun remains the package manager and script runner.
- `cf auth login` now stores credentials in the operating system keyring when one is available.

Read [compatibility notes](gotchas.md) for Windows builder startup, older plugins, pagination, and local storage.

## Typed configuration

Use `defineConfig`, bindings, exports, and triggers from `cf/config`. Set the project to ESM and keep configuration imports Node-loadable, including explicit `.ts` extensions.

```ts
import process from 'node:process'
import { bindings, defineConfig, exports } from 'cf/config'
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' }

export default defineConfig({
  accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
  worker: {
    name: 'example-worker', entrypoint, compatibilityDate: '2026-10-05',
    env: { DB: bindings.d1({ name: 'example-db' }) },
    exports: { Counter: exports.durableObject({ storage: 'sqlite' }) },
  },
})
```

Keep the existing compatibility date when migrating tooling. Use the new types and builders to convert Wrangler configuration fields. A `cf-worker` import supplies types without executing the Worker module during config loading.

- `accountId` and `complianceRegion` in the nearest default-exported config provide account defaults for ordinary API commands. These commands load the config, so import and runtime errors can stop them. Convert Wrangler account settings explicitly.
- Return a complete config for each mode. Environments are not merged, and API commands and Wrangler builds can leave mode undefined. Keep account selection independent of implicit modes or pass the intended mode consistently.
- `cloudflare.config.ts` owns runtime and deployment settings. Vite config or experimental `wrangler.config.ts` owns bundling. Set the asset source there; `assets.directory` is not a field in the new runtime config. Use `assets.basePath` only when assets are served under a path prefix.
- Include `.cloudflare/types` explicitly in TypeScript configuration because wildcard discovery skips dot directories. Enable `allowImportingTsExtensions` for config imports. Generate types with `cf workers types` or the Vite plugin.
- To type a Worker in `cloudflare.config.ts`, import `WorkerConfig` from `cf/config`. The plugin's own `WorkerConfig` type is for auxiliary and prerender Worker config.

### Compatibility dates from 2026-11-17

Do not change an existing Worker's compatibility date as part of a tooling migration. A new date of `2026-11-17` or later turns on two runtime changes for JavaScript Workers:

- **New module registry.** Modules resolve by URL and `import.meta` is available. With Node.js compatibility, `require()` can load ES modules that do not use top-level `await`. Check dependencies for invalid import attributes and changed `require()` behavior.
- **`request.signal`.** Client disconnects abort `request.signal`. Pass it to `fetch` and other cancellable work, and make cleanup safe to run when the client leaves.

Use the documented opt-out flags only when a tested migration needs them.

## Durable Objects

`worker.exports` replaces ordered migration history. On the first switch, declare every live class with its existing `sqlite` or `legacy-kv` storage. Include tombstones only for pending lifecycle changes, and remove them when a deployment reports them stale. Omit renames and deletes that have already been applied.

For an existing Wrangler deployment, compare class names, namespace and storage identity, bindings, and variable handling before switching deployment paths. If an adapter is needed to preserve existing behavior such as `keep_vars`, derive it from shared configuration data and keep it until the transition is checked. New projects use the documented exports model.

The runtime behavior changed in late 2026:

- **Automatic retries.** `fetch()` and RPC calls to a Durable Object are retried when they fail before reaching it: up to four retries, none started more than 10 seconds after the first call. A call that may have arrived is not run twice unless the method is marked with `retryable()` from `cloudflare:durable-objects`. Your own retry loop now multiplies attempts; lower it or pass `retry: { maxRetries: 0 }` to `get()` or `getByName()`. These APIs need Wrangler 4.158.0 or newer.
- **Deferred code updates.** After a deploy, an active object can keep running its old code for up to five minutes while it waits to hibernate. A deployment is not live in every object immediately; keep old and new code compatible with the stored data during that window.

## Configuration and command migration

1. Inventory configs and every script that reads them. Preview with `cf migrate --dry-run`, then resolve generated follow-up items before removing old configuration.
2. Migrate Wrangler configuration before running `cf init`, `dev`, `build`, or `deploy`. Without `cloudflare.config.ts`, automatic setup ignores Wrangler config and can rewrite files and install packages. `cf deploy --dry-run` now shows planned setup changes and skips the build and upload; it does not test a deployment or authorize one.
3. Preserve account, Worker, binding, resource, compatibility, and migration identities. Keep secrets outside tracked config. Resource commands expect API IDs, not legacy binding names.
4. In automated deploys, use `cf deploy --no-provision` so a binding without a resource ID fails instead of creating a new resource.
5. Find command equivalents with `cf cli search`, `cf schema`, and help. RC.1 renamed some generated commands without aliases, such as `cf workers secrets bulk` to `bulk-edit`; check scripts against the installed version. Use Wrangler for single-secret writes, passing the Worker name explicitly because Wrangler does not read `cloudflare.config.ts`. `cf observability tail` streams live events.
6. Update callers to the new output format. Check pagination metadata, D1 value conversion, and transaction behavior where the application depends on them.

## Local data, builds, and tests

Resource commands default to **remote**. Select local or remote separately from the account or target. Supported `--local` commands start a short-lived runtime. Pass `--persist-to` explicitly: the default storage is shared across projects, while the Vite plugin dev server uses the project's `.cloudflare/state` directory.

Keep development, migrations, and local readers on the same persistence root. Use a separate temporary root for storage tests. D1 local queries use `cf d1 raw`; `cf d1 query` is remote-only. Pass migration directory, pattern, and table options explicitly.

`cf dev`, `cf build`, and `cf deploy` run the project's installed `vite` or `vp` for Vite projects. The old `cf-vite` executable is removed. To keep development fully local, set `cloudflare({ remoteBindings: false })` instead of `cf dev -- --local`. A framework with its own two-stage build, such as Marko Run, still needs a separate check.

`cf build` skips extra steps in the package's build script. Chain typechecks or generation steps with `cf build` in your own script. Builds write **Build Output v1** to `.cloudflare/output/v1/`. Its root `config.json` keeps account settings under `settings` and records the `producer`. cf rejects v0 output, so delete old output and rebuild before deploying with the RC. Prebuilt operations must request the recorded mode, or omit `--mode` when the output records none.

`@cloudflare/vitest-plugin@1.8.4` accepts Vitest `^4.1.0 || ^5.0.0`, so it can share Vite+'s Vitest 5.1.0. Run a Worker test that reads and writes its bindings and storage under `vp test` before merging a separate Worker test setup into the main one.

When upgrading, check the selected CLI, plugin, and config package versions and command schemas. Run local config loading, build-output checks, and isolated storage tests before removing an adapter.

## Optional production features

Add these when the app needs them, not as template defaults:

- **Workers Issues** groups uncaught exceptions, failed invocations, 5xx responses, and logged errors, and can send an issue to a coding agent or webhook. Enable it with `worker.observability.issues.enabled: true` in `cloudflare.config.ts`, and enable source maps for readable stacks. Keep secrets and personal data out of logged errors.
- **AI Gateway Auto Router** (`cloudflare/auto`) picks a model by task and cost. Consider it for mixed, low-stakes workloads; keep explicit models where quality matters.
- **Protected quick tunnels** (`cf tunnels quick-start --allowed-mail`) share a local demo behind an emailed code. They are for development, not production; check streaming before using them for agents.

Sources: [cf RC.0](https://github.com/cloudflare/cf/releases/tag/cf%401.0.0-rc.0), [cf RC.1](https://github.com/cloudflare/cf/releases/tag/cf%401.0.0-rc.1), [cf beta.13](https://github.com/cloudflare/cf/releases/tag/cf%401.0.0-beta.13), [Vite plugin RC.0](https://github.com/cloudflare/workers-sdk/releases/tag/%40cloudflare/vite-plugin%402.0.0-rc.0), [Vite plugin RC.1](https://github.com/cloudflare/workers-sdk/releases/tag/%40cloudflare/vite-plugin%402.0.0-rc.1), [cf projects](https://developers.cloudflare.com/cf/projects/), [typed configuration](https://developers.cloudflare.com/cf/projects/cloudflare-config/), [Wrangler migration](https://developers.cloudflare.com/cf/wrangler/), [conversion reference](https://developers.cloudflare.com/cf/wrangler/reference/), [new module registry](https://developers.cloudflare.com/changelog/post/2026-11-02-module-registry-default/), [Request.signal](https://developers.cloudflare.com/changelog/post/2026-11-02-request-signal-default/), [Durable Object retries](https://developers.cloudflare.com/changelog/post/2026-11-05-durable-objects-automatic-retries/), [deferred code updates](https://developers.cloudflare.com/changelog/post/2026-10-30-durable-objects-deferred-code-updates/), [Workers Issues](https://developers.cloudflare.com/workers/observability/issues/), [Auto Router](https://developers.cloudflare.com/ai-gateway/features/routing/auto-router/), [test-plugin peers](https://registry.npmjs.org/%40cloudflare%2Fvitest-plugin/1.8.4).
