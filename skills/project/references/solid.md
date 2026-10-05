---
reviewed: 2026-10-05
review_after: 2026-11-05
---

# Solid 2 applications

Use a browser-only app with an existing backend, routed static pages when server rendering is unnecessary, and start mode for SSR, server functions, sessions, or API routes. Keep explicit routes when they fit the app; file-system routing is optional.

## Package versions

- `solid-js` and `@solidjs/web`: `2.0.0-rc.13`.
- `@solidjs/vite-plugin`: `3.0.0-next.47`, with Vite `^8 || ^9` peers.
- `@solidjs/router`: `2.0.0-next.35`.
- `@solidjs/testing-library`: `1.0.0-beta.3`.
- The runtime, renderer, compiler, and router have matching peer requirements. Pin this prerelease set together.
- At the 2026-10-05 review, Solid's `latest` tag was `1.9.15` and Router's was `1.0.0`. Use explicit versions to select Solid 2 and Router 2.

## New projects and SolidStart migration

Start from the closest official Solid 2 template. **Released SolidStart 2 uses Solid 1.** To migrate a SolidStart application, create a separate Solid 2 start-mode app and move code into it while rewriting its framework and server integrations.

- Ordinary SPA compilation uses `solid()` from `@solidjs/vite-plugin`.
- Start mode uses `solid({ start: true })`; add `ssr: true` and `serverFunctions: true` only when needed.
- Start mode generates application entries. Add a router separately, and add `filesystem-routing` and its plugin when file routes or API dispatch are needed.
- Use `src/App.tsx` for the application and `src/Document.tsx` for the document shell. Remove or rewrite old SolidStart entries before the first build: start mode selects existing conventional entry files instead of generating replacements.
- Add aliases explicitly. Rewrite Vinxi, Nitro, and H3 imports, middleware, cookies, sessions, and host adapters against the new APIs.
- A fullstack build exposes `handleRequest` from `dist/server/server.js` and browser assets in `dist/client`. The host adapter must serve the assets and pass web `Request` and `Response` objects through the handler. Test streaming, separate `Set-Cookie` headers, environment values, and asset handling on that adapter.

## Reactivity and JSX

Read `CHEATSHEET.md` in the installed `solid-js` package for the selected release's APIs. Search application code, declarations, tests, and configuration for old package paths.

1. Move DOM APIs and types from `solid-js/web` to `@solidjs/web`, stores from `solid-js/store` to `solid-js`, and `jsxImportSource` to `@solidjs/web`.
2. Account for staged writes: setters become visible on the next microtask. Remove `batch`; use `flush()` only at a boundary that must observe committed state synchronously.
3. Split effects into tracked compute and untracked side-effect functions. Read store properties in the compute function so they are tracked. Return cleanup from the side-effect function and replace mount work with `onSettled`.
4. Convert stores to draft setters. Review path updates, `produce`, snapshots, function-valued state, and persisted data shapes as you convert them.
5. Convert fetching one flow at a time. Async computations can hold other writes in a shared update until they settle, changing when unrelated parts of the screen update.
6. Replace boundaries and JSX forms using the installed release's APIs: `Loading`, `Errored`, `Reveal`, context components, class arrays or objects, and ref callbacks.

Pass values through ordinary props and read changing values through `props.name` in JSX or computations. Put changing event decisions inside a stable handler. Component and flow-callback bodies are not tracking scopes.

## Router 2

Create one router at module scope and move the route tree out of JSX:

```tsx
import { createRouter } from '@solidjs/router'
export const Router = createRouter({
  routes: [{ path: '/', component: Home }, { path: '/players/:id', component: Player }],
})
// Mount the instance; a function child can provide the shared shell.
```

Use `defineRoutes` when extracting route arrays so literal paths stay typed. Replace `<A>` with anchors, active classes with router state attributes, and alternate router components with history adapters. File routes use `fileRoutes(pageRoutes)` from `@solidjs/router/fs`.

Replace the old router with the Router 2 instance. Preserve shell lifetime and cleanup across navigation, and migrate preloads, queries, redirects, pending forms, back navigation, and SSR hydration together.

## Tests and server boundaries

Resolve browser and development package conditions for DOM tests and compile them with the Solid plugin. Retain render disposers, use `flush()` for synchronous assertions, and use `resolve(() => value())` to wait for a reactive value to settle. Test initial loading, held updates, failure, and recovery separately. See [compatibility notes](gotchas.md) for test-runner boundaries.

Validate input and authorize requests inside every callable server function and API handler. For Gau integration, read [authentication](auth.md).

When upgrading, check package peers and the installed cheatsheet. Run development diagnostics, typechecks, compiled tests, and production builds; check navigation and disposal, plus SSR and hydration when used.

Sources: [compiler peers](https://registry.npmjs.org/%40solidjs%2Fvite-plugin/3.0.0-next.47), [Router peers](https://registry.npmjs.org/%40solidjs%2Frouter/2.0.0-next.35), [project shapes](https://v2.solidjs.com/getting-started/project-shapes), [official templates](https://github.com/solidjs/templates/tree/main/solid-v2), [Solid 1 migration](https://v2.solidjs.com/migration/from-solid-1), [SolidStart migration](https://v2.solidjs.com/migration/from-solid-start), [Router migration](https://v2.solidjs.com/migration/from-solid-router), [server-function security](https://v2.solidjs.com/building-apps/server-functions/arguments-and-security).
