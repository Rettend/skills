---
reviewed: 2026-11-18
review_after: 2026-12-02
---

# OpenCode V2

Build application agents on OpenCode. It owns sessions, agents, provider and model selection, skills, tools, permissions, and event streams, so the application does not need its own agent loop or session store. The reviewed release is **2.3.2**; `@opencode/sdk` and `@opencode/client` are published with matching versions.

## Choose embedded or remote

- **Embedded** (`@opencode/sdk`): the app owns the OpenCode server and its lifetime. Use it for a backend or Worker that runs agents for its users. It opens no network port.
- **Remote** (`@opencode/client`): the app talks to an OpenCode service that is already running, such as the user's desktop service or a shared server. Use it for tools, scripts, and UIs that drive an existing setup.

Both expose the same generated API, errors, request options, and async-iterable streams. Read the installed package's types rather than importing internals.

## Run inside the application

Create the host with `OpenCode.create()` and release it with `await using`, or call `await opencode.close()` where explicit resource management is unavailable:

```ts
import { OpenCode } from '@opencode/sdk'

await using opencode = await OpenCode.create()
const session = await opencode.sessions.create({ location: { directory: '/workspace' } })
await opencode.sessions.prompt({ sessionID: session.id, text: 'Review the current changes' })
```

Pass plugins at startup or add them later with `await opencode.plugin(plugin)`. For Cloudflare Durable Objects, use the [Cloudflare SDK guide](https://opencode.ai/v2/docs/build/sdk/cloudflare) and test the build in workerd.

## Reuse the running service

Use `@opencode/client` when controlling OpenCode over its HTTP API. From a Node host, `Service.discover()` finds a healthy service without starting one; `Service.ensure()` can start a compatible service. `Service.headers(endpoint)` supplies its authentication headers. Check the service version against the client before relying on newer APIs.

For command-line access, use `opencode api`. It discovers the service and supplies authentication. Inspect the running server's `/openapi.json` or the V2 API reference before constructing a request.

## Sessions and control

Use the session and inbox methods to send prompts, steer a running agent, queue work, cancel, change the agent or model for later requests, and read session state. Do not track this state separately in the app.

Provider access is account-specific. Read the provider registry for the models a user can actually use, and keep provider credentials on the server side, never in browser code. Check permissions inside each tool, not only in the UI.

## Change behavior while it runs

V2 plugins can change the running service through:

- **Transforms** add or change registered agents, providers, models, tools, skills, commands, MCP servers, and references. Dispose a registration to remove its changes.
- **Reloads** rerun transforms after you refresh their source data. Load external data before the synchronous transform and call `reload()` after updating it.
- **Hooks** modify incoming prompts, outgoing context, provider requests, and retry behavior.

Keep these timing differences in mind:

- Each model request keeps the tool definitions it started with. Registry changes apply to later requests. Tool functions that read mutable plugin data can still see changes to that data.
- A domain's `reload()` reruns its transforms using their current inputs. Reloading plugin source code is a separate operation.
- Request hooks change the outgoing call while leaving saved history and configuration intact. Incoming-prompt hooks change the user input before it is saved.
- Read the updated registry or session to confirm the change, and check connection status for services that need to connect.

## Events and recovery

The client event stream delivers live events. After a disconnect, subscribe again and reload session state to recover missed updates. Filter events by session or location because a plugin can receive events from other locations.

Pass cancellation signals into network and tool operations. On shutdown, cancel running sessions you own, stop subscriptions, dispose registrations, then close the host. Buffer slow UI work so it does not hold up shared event handling.

## Background work

Since 2.3, several things that used to block now continue in the background. Callers that wait for results need to handle this:

- **Subagents** always run in the background, return their session ID immediately, and report to the parent whenever they go idle. A report can say the subagent is still running.
- **Shell commands** that pass their timeout move to the background instead of being killed. A timeout no longer means the process stopped; check its state or stop it explicitly.
- **Compaction** writes its summary in the background as a session nears the limit. Set `compaction.background: false` to turn this off; an unused background summary still costs tokens.

## Scripts, CI, and worktrees

- `opencode run -w "<task>"` starts the session in a new Git worktree; `--worktree=<name>` names it. It cannot be combined with `--continue` or `--session`. Remove the worktree when the work has been merged or abandoned; GitButler 0.23 lists worktrees created by other tools.
- `opencode run --archived` keeps scripted and CI sessions out of the inbox and session lists.
- `opencode run` waits for background shell commands, subagents, and image jobs it started. A dev server or file watcher keeps the run open indefinitely, so set a timeout on CI jobs and stop background jobs explicitly.

## MCP servers

Set `pool: true` on an MCP server to share one connection across projects with the same setup, which saves processes and memory. Only use it for servers whose state can be shared between projects, and confirm the behavior with the real server and config.

## Provider notes

2.3.2 fixes prompt caching for GPT-6.2 on Responses routes by sending the system prompt as a leading developer message. Do not add a workaround for this in application code without reproducing the problem on the current release.

## Sources and refresh

- [V2 client and service discovery](https://opencode.ai/v2/docs/build/client)
- [V2 embedded SDK](https://opencode.ai/v2/docs/build/sdk)
- [V2 Cloudflare SDK](https://opencode.ai/v2/docs/build/sdk/cloudflare)
- [V2 plugins, transforms, hooks, and snapshot behavior](https://opencode.ai/v2/docs/build/plugins)
- [V2 API](https://opencode.ai/v2/docs/api)
- [V2 skills](https://opencode.ai/v2/docs/skills)
- Releases: [2.2.6](https://github.com/anomalyco/opencode/releases/tag/v2.2.6), [2.3.0](https://github.com/anomalyco/opencode/releases/tag/v2.3.0), [2.3.1](https://github.com/anomalyco/opencode/releases/tag/v2.3.1), [2.3.2](https://github.com/anomalyco/opencode/releases/tag/v2.3.2)

When upgrading, check the service and client versions, then test the API operations the application uses: lifecycle, tool registration, session recovery, and cancellation. Read `/v2/docs/` for V2 configuration and APIs; the published editor schema may still describe V1.
