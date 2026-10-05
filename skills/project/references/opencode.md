---
reviewed: 2026-10-05
review_after: 2026-11-05
---

# OpenCode V2

Use OpenCode when the application needs sessions, tools, skills, permissions, and provider connections. It can run as a service or inside the application.

## Reuse the running service

Use `@opencode/client` when controlling OpenCode over its HTTP API. From a Node host, `Service.discover()` finds a healthy service without starting one; `Service.ensure()` can start a compatible service. `Service.headers(endpoint)` supplies its authentication headers.

For command-line access, use `opencode api`. It discovers the service and supplies authentication. Inspect the running server's `/openapi.json` or the V2 API reference before constructing a request.

Use the session and inbox APIs to send prompts, steer a running agent, queue work, or change the selected model.

## Run inside the application

`@opencode/sdk` runs the server in-process without opening a network port. Create it with `OpenCode.create()` and close it with `await using` or `await opencode.close()` to release its resources.

The SDK accepts plugins at startup and through `await opencode.plugin(plugin)` afterward. For Cloudflare Durable Objects, use the [Cloudflare SDK guide](https://opencode.ai/v2/docs/build/sdk/cloudflare).

## Change behavior while it runs

V2 plugins can change the running service through:

- **Transforms** add or change registered agents, providers, models, tools, skills, commands, MCP servers, and references. Dispose a registration to remove its changes.
- **Reloads** rerun transforms after you refresh their source data. Load external data before the synchronous transform and call `reload()` after updating it.
- **Hooks** modify incoming prompts, outgoing context, provider requests, and retry behavior.
- **Session methods** change the agent or model for later requests, steer or queue prompts, interrupt execution, and inspect state.

These let an application change models, refresh tools, or adjust the next request while the service keeps running.

Keep these timing differences in mind:

- Each model request keeps the tool definitions it started with. Registry changes apply to later requests. Tool functions that read mutable plugin data can still see changes to that data.
- A domain's `reload()` reruns its transforms using their current inputs. Reloading plugin source code is a separate operation.
- Request hooks change the outgoing call while leaving saved history and configuration intact. Incoming-prompt hooks change the user input before it is saved.
- Read the updated registry or session to confirm the change, and check connection status for services that need to connect.

## Events and recovery

The client event stream delivers live events. After a disconnect, subscribe again and reload session state to recover missed updates. Filter events by session or location because a plugin can receive events from other locations.

Pass cancellation signals into network and tool operations. Dispose registrations and stop subscriptions during cleanup. Buffer slow UI work so it does not hold up shared event handling.

## Sources and refresh

- [V2 client and service discovery](https://opencode.ai/v2/docs/build/client)
- [V2 embedded SDK](https://opencode.ai/v2/docs/build/sdk)
- [V2 Cloudflare SDK](https://opencode.ai/v2/docs/build/sdk/cloudflare)
- [V2 plugins, transforms, hooks, and snapshot behavior](https://opencode.ai/v2/docs/build/plugins)
- [V2 API](https://opencode.ai/v2/docs/api)
- [V2 skills](https://opencode.ai/v2/docs/skills)

When upgrading, check the service and client versions, then test the API operations the application uses. Read `/v2/docs/` for V2 configuration and APIs; the published editor schema may still describe V1.
