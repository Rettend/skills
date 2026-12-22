---
reviewed: 2026-11-18
review_after: 2026-12-02
---

# Solid 2 applications

Use a browser-only app with an existing backend, routed static pages when server rendering is unnecessary, and start mode for SSR, server functions, sessions, or API routes. Keep explicit routes when they fit the app; file-system routing is optional.

## Package versions

- `solid-js` and `@solidjs/web`: `2.0.1`.
- `@solidjs/vite-plugin`: `3.0.1`, with Vite `^8 || ^9` peers and Node 22.12 or newer. It replaces `vite-plugin-solid`.
- `@solidjs/router`: `2.0.0`.
- `@solidjs/testing-library`: `1.0.0-rc.2` is the Solid 2 line; its `latest` tag, `0.8.10`, is for Solid 1. Check its peers before pinning.
- Install the runtime, renderer, compiler, and router together and avoid a second Solid runtime in the dependency tree.

Solid 2 is stable, but a Solid 1 app still needs the [migration guide](https://v2.solidjs.com/migration/from-solid-1) and a full test pass. Gau 1.7.2's peer ranges accept these stable versions; test the app's auth flow before relying on that.

## New projects and SolidStart migration

Start from the closest official Solid 2 template. **SolidStart is retired**: core and the Vite plugin now provide server functions, SSR, and request handling. For server features, use start mode or a separately tested host and router. Migrate an existing SolidStart app by creating a Solid 2 start-mode app and moving code into it while rewriting its framework and server integrations.

- Ordinary SPA compilation uses `solid()` from `@solidjs/vite-plugin`.
- Start mode uses `solid({ start: {} })` in plugin 3.0; the old `start: true` spelling is from prereleases. Copy SSR, server-function, middleware, and adapter options from the installed plugin's README rather than older snippets.
- Start mode generates application entries. Add a router separately, and add `filesystem-routing` and its plugin when file routes or API dispatch are needed.
- Use `src/App.tsx` for the application and `src/Document.tsx` for the document shell. Remove or rewrite old SolidStart entries before the first build: start mode selects existing conventional entry files instead of generating replacements.
- Add aliases explicitly. Rewrite Vinxi, Nitro, and H3 imports, middleware, cookies, sessions, and host adapters against the new APIs.
- A production build exposes a `{ fetch }` handler that takes web `Request` objects and returns `Response` objects. A deploy target still needs a provider plugin or adapter, such as `@cloudflare/vite-plugin`. Test streaming, separate `Set-Cookie` headers, environment values, and asset handling on that host.

## Reactivity and JSX

Read `CHEATSHEET.md` in the installed `solid-js` package for the selected release's APIs. Search application code, declarations, tests, and configuration for old package paths.

1. Move DOM APIs and types from `solid-js/web` to `@solidjs/web`, stores from `solid-js/store` to `solid-js`, and `jsxImportSource` to `@solidjs/web`.
2. Account for staged writes: setters become visible on the next microtask. Remove `batch`; use `flush()` only at a boundary that must observe committed state synchronously.
3. Split effects into tracked compute and untracked side-effect functions. Read store properties in the compute function so they are tracked. Return cleanup from the side-effect function and replace mount work with `onSettled`.
4. Convert stores to draft setters. Review path updates, `produce`, snapshots, function-valued state, and persisted data shapes as you convert them.
5. Convert fetching one flow at a time. Async computations can hold other writes in a shared update until they settle, changing when unrelated parts of the screen update.
6. Replace boundaries and JSX forms using the installed release's APIs: `Loading`, `Errored`, `Reveal`, context components, class arrays or objects, and ref callbacks.

Pass values through ordinary props and read changing values through `props.name` in JSX or computations. Put changing event decisions inside a stable handler. Component and flow-callback bodies are not tracking scopes.

## Development diagnostics

Development builds report reactive mistakes with a stable code, such as `STRICT_READ_UNTRACKED`, the component path, and a source location. Run the dev build, fix each reported code at its location, and load the [reactivity diagnostics skill](https://github.com/solidjs/solid/tree/next/packages/solid/skills/reactivity-diagnostics) when it is installed. Treat a clean diagnostics run as part of the migration check.

## Router 2

Create one router at module scope and move the route tree out of JSX:

```tsx
import { createRouter } from '@solidjs/router'
export const Router = createRouter({
  routes: [{ path: '/', component: Home }, { path: '/players/:id', component: Player }],
})
// Mount the instance; a function child can provide the shared shell.
```

Router 2.0 removes `<Router>`, `<HashRouter>`, `<MemoryRouter>`, `<StaticRouter>`, JSX `<Route>`, `<A>`, and `Navigate`. Use route objects with `browserHistory`, `hashHistory`, or `memoryHistory`, and plain `<a href>` links; the router sets `aria-current`, `data-active`, and `data-pending`. For redirects, call `useNavigate()` in the route component or redirect from a preload. `useCurrentMatches` is now `useRouteMatches`.

Use `defineRoutes` when extracting route arrays so literal paths stay typed. File routes use `fileRoutes(pageRoutes)` from `@solidjs/router/fs`. Preserve shell lifetime and cleanup across navigation, and migrate preloads, queries, redirects, pending forms, back navigation, and SSR hydration together.

## Libraries

Look for a maintained primitive or component before writing browser-API, focus, keyboard, or popup code by hand.

### Solid Primitives 2

[Solid Primitives](https://primitives.solidjs.community) ships about 100 tree-shakeable `@solid-primitives/*` packages, such as `storage`, `event-listener`, `resize-observer`, `media`, `scheduled`, `keyboard`, and `i18n`. Each package took a new major for Solid 2 (for example `utils@7`, `storage@5`); their stable releases came out on 2026-11-17 and require `solid-js` and `@solidjs/web` `^2.0.0`. Solid 1 apps stay on the previous major of each package.

Before migrating, read the [migration guide](https://primitives.solidjs.community/migration) and the changelog of each package you use:

- `fetch` and `resource` still require Solid 1, with no Solid 2 version. Replace them with async computations. `immutable` and `db-store` were removed.
- `stream` is replaced by `mediastream`, with a different API.
- Primitives that returned a resource now return plain accessors; show pending and error states with `Loading` and `Errored`. `.loading`, `.error`, `mutate`, and `refetch` are gone.
- `use:` directives became ref factories: `ref={fileUploader(options)}`, combined as `ref={[a, b]}`.

### UI SDK

[UI SDK](https://ui-sdk.dev/docs/solid) is Vercel's library of UI behaviors, such as focus, keyboard navigation, selection, popups, and drag and drop, with matching ARIA. It ships more than 50 unstyled components, including Dialog, Select, Combobox, Menu, Tooltip, Toast, and Date Picker, and lets you build missing components from the same behaviors with `definePrimitive` and `createParts`. It is in beta (`0.1.0-beta.10` on 2026-11-18, released often), under Vercel's public beta terms; pin exact versions and recheck its docs on each upgrade.

- Install `@ui-sdk/solid` and `@ui-sdk/core` together at the same version. The Solid adapter requires Solid 2 (`>=2.0.0-rc.14 <3`); Solid 1 is unsupported.
- With Vite, add `optimizeDeps: { exclude: ['@ui-sdk/core'] }`. Otherwise the app and the adapter load separate copies of the core, and components throw in development. Its install page shows `solid({ start: true })`; with plugin 3.0, use `start: {}`.
- Import each component from its own entry, such as `@ui-sdk/solid/dialog`. Components are unstyled: style them with UnoCSS or app CSS through their attributes and CSS variables. `@ui-sdk/core/web.css` is an optional default look.
- Each package includes docs for the installed version. Read `node_modules/@ui-sdk/solid/docs/llms.txt` first, then only the pages the task needs. The agent skill ships at `node_modules/@ui-sdk/core/skills/ui-sdk/SKILL.md`; load it from there rather than installing it globally.
- `@ui-sdk/core/testing` checks keyboard, focus, and ARIA behavior. `createAgent` and WebMCP let an agent read component state and call component actions; allow only the actions the agent needs.
- `@ui-sdk/web` provides the same components as custom elements, which may suit Marko. That combination has not been tested here.

It has not been tested here with stable Solid 2.0.1, Vite+, UnoCSS, or SSR on Cloudflare. Check a component's hydration, keyboard use, and production CSS before adopting it widely.

## Tests and server boundaries

Resolve browser and development package conditions for DOM tests and compile them with the Solid plugin. Retain render disposers, use `flush()` for synchronous assertions, and use `resolve(() => value())` to wait for a reactive value to settle. Test initial loading, held updates, failure, and recovery separately. See [compatibility notes](gotchas.md) for test-runner boundaries.

Validate input and authorize requests inside every callable server function and API handler. For Gau integration, read [authentication](auth.md).

When upgrading, check package peers and the installed cheatsheet. Run development diagnostics, typechecks, compiled tests, and production builds; check navigation, redirects, data loading, server-function auth, and disposal, plus SSR, hydration, and the host adapter build when used.

Sources: [Solid 2.0 announcement](https://www.solidjs.com/blog/solid-2-0-the-long-hold/), [core 2.0.1](https://github.com/solidjs/solid/releases/tag/solid-js%402.0.1), [Router 2.0](https://github.com/solidjs/solid-router/releases/tag/v2.0.0), [plugin 3.0.0](https://github.com/solidjs/solid-vite-plugin/releases/tag/%40solidjs/vite-plugin%403.0.0), [plugin 3.0.1 peers](https://registry.npmjs.org/%40solidjs%2Fvite-plugin/3.0.1), [project shapes](https://v2.solidjs.com/getting-started/project-shapes), [official templates](https://github.com/solidjs/templates/tree/main/solid-v2), [Solid 1 migration](https://v2.solidjs.com/migration/from-solid-1), [SolidStart migration](https://v2.solidjs.com/migration/from-solid-start), [Router migration](https://v2.solidjs.com/migration/from-solid-router), [server-function security](https://v2.solidjs.com/building-apps/server-functions/arguments-and-security), [Solid Primitives](https://github.com/solidjs-community/solid-primitives), [Solid Primitives migration](https://primitives.solidjs.community/migration), [UI SDK](https://github.com/vercel-labs/ui), [UI SDK Solid installation](https://ui-sdk.dev/docs/solid/installation), [UI SDK peers](https://registry.npmjs.org/%40ui-sdk%2Fsolid/0.1.0-beta.10).
