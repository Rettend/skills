---
reviewed: 2026-10-05
review_after: 2026-11-05
---

# Cloudflare Workers configuration

Choose `cf` for a new typed Workers project. An existing Wrangler project can use `cf` for account and resource commands before migrating. Keep Wrangler project commands until its configuration is converted.

## Package and runtime versions

- Reviewed versions: `cf@1.0.0-beta.12` and `@cloudflare/config@0.23.0`.
- The cf project docs, updated September 30, describe Cloudflare Vite plugin **2.0 beta**. The reviewed beta tag is `2.0.0-beta.sha-52b0dc0e9`, with Vite 7 and 8 peers.
- At the 2026-10-05 review, the plugin's `latest` tag was `1.62.5`. When migrating a setup pinned to plugin `1.62.5` and Wrangler `4.147.0`, replace experimental new-config/build-output options with the selected 2.0 beta API.
- Config loading requires **Node 22.18.0 or newer** and does not support Bun. Use Node **24.11.0 or newer on the Node 24 line** with Vite+. Bun remains the package manager and script runner.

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
- `cloudflare.config.ts` owns runtime and deployment settings. Vite config or experimental `wrangler.config.ts` owns bundling. Set the asset source there; `assets.directory` is not a field in the new runtime config.
- Include `.cloudflare/types` explicitly in TypeScript configuration because wildcard discovery skips dot directories. Enable `allowImportingTsExtensions` for config imports. Generate types with `cf workers types` or the selected Vite plugin.

## Durable Object migration

`worker.exports` replaces ordered migration history. On the first switch, declare every live class with its existing `sqlite` or `legacy-kv` storage. Include tombstones only for pending lifecycle changes, and remove them when a deployment reports them stale. Omit renames and deletes that have already been applied.

For an existing Wrangler deployment, compare class names, namespace and storage identity, bindings, and variable handling before switching deployment paths. If an adapter is needed to preserve existing behavior such as `keep_vars`, derive it from shared configuration data and keep it until the transition is checked. New projects use the documented exports model.

## Configuration and command migration

1. Inventory configs and every script that reads them. Preview with `cf migrate --dry-run`, then resolve generated follow-up items before removing old configuration.
2. Migrate Wrangler configuration before running `cf init`, `dev`, `build`, or `deploy`. Without `cloudflare.config.ts`, automatic setup ignores Wrangler config and can rewrite files and install packages without confirmation in CI. This also applies to `cf deploy --dry-run`.
3. Preserve account, Worker, binding, resource, compatibility, and migration identities. Keep secrets outside tracked config. Resource commands expect API IDs, not legacy binding names.
4. Find command equivalents with `cf cli search`, `cf schema`, and help. Use Wrangler for single-secret writes and live logs, passing the Worker name explicitly because Wrangler does not read `cloudflare.config.ts`.
5. Update callers to the new output format. Check pagination metadata, D1 value conversion, and transaction behavior where the application depends on them.

## Local data, builds, and tests

Resource commands default to **remote**. Select local or remote separately from the account or target. Supported `--local` commands start a short-lived runtime. Pass `--persist-to` explicitly: the default storage is shared across projects, while the Vite plugin 2.0 beta dev server uses the project's `.cloudflare/state` directory.

Keep development, migrations, and local readers on the same persistence root. Use a separate temporary root for storage tests. D1 local queries use `cf d1 raw`; `cf d1 query` is remote-only. Pass migration directory, pattern, and table options explicitly.

`cf build` delegates to the framework or builder and skips extra steps in the package's build script. Chain typechecks or generation steps with `cf build` in your own script. Inspect `.cloudflare/output/v0`; prebuilt operations must request its recorded mode, or omit `--mode` when the output records none.

`@cloudflare/vitest-plugin@1.3.6` requires Vitest, runner, and snapshot packages at `^4.1.0`, while Vite+ 1 uses `5.0.1`. Isolate Worker tests on a compatible toolchain or retain an existing Bun and Miniflare setup. UI DOM tests can remain on Vite+.

When upgrading, check the selected CLI, plugin, and config package versions and command schemas. Run local config loading, build-output checks, and isolated storage tests before removing an adapter.

Sources: [cf projects](https://developers.cloudflare.com/cf/projects/), [typed configuration](https://developers.cloudflare.com/cf/projects/cloudflare-config/), [Wrangler migration](https://developers.cloudflare.com/cf/wrangler/), [conversion reference](https://developers.cloudflare.com/cf/wrangler/reference/), [Vite plugin tags](https://registry.npmjs.org/%40cloudflare%2Fvite-plugin), [test-plugin peers](https://registry.npmjs.org/%40cloudflare%2Fvitest-plugin/1.3.6), [config loader](https://github.com/cloudflare/workers-sdk/blob/main/packages/config/src/load.ts).
