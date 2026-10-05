---
reviewed: 2026-10-05
review_after: 2026-11-05
---

# AI

Use Pi Agent Core for an application's agent loop, models.dev for model information, and Workers AI for Cloudflare-hosted inference. For an application built around OpenCode sessions and tools, read [OpenCode](opencode.md). For sign-in and account connections, read [Auth](auth.md).

## Pi Agent Core

Pi Agent Core provides state, tool execution, streaming, and steering. For a single model request, use its provider layer directly. In Pi 1.0, durable sessions moved to `@earendil-works/pi-durable`; Agent Core contains the agent loop and its types.

The reviewed release is 1.0.3. Its declared runtime requirement is Node 22.19 or newer. Install the packages with Bun:

```sh
bun add --exact @earendil-works/pi-agent-core@1.0.3 @earendil-works/pi-ai@1.0.3
```

Create a model registry with `createModels()`, register the provider, and resolve the model. Pass `models.streamSimple.bind(models)` as the agent's `streamFn`. Use the package README that matches the installed release; older `@mariozechner/*` examples use a different API.

Use `Agent` for the conversation and its tools. Keep UI-only messages out of provider requests with the context conversion hooks. Resolve expiring credentials through the supported key callback.

- **Streaming:** subscribe to runtime events and update the UI from them. Listeners are awaited in registration order, so keep per-token work small.
- **Completion:** `prompt()` and `waitForIdle()` finish after the `agent_end` listeners settle. Use these when saving the final result.
- **Tools:** validate arguments and check permissions in each tool. Throw on failure so the runtime records an error. Tool batches run in parallel by default; mark dependent operations sequential.
- **Steering:** `steer()` adds input after the current tool batch; `followUp()` queues work for when the agent would stop. Use `abort()` to cancel and pass its signal into tool operations.
- **Context:** `prepareRequest` can load the saved context before each request. `finishTurn` controls whether another turn runs. Give continued runs a clear stopping condition.
- **Event order:** tools can finish in a different order from their calls. Match UI updates by tool-call ID.

Use a backend or Pi's proxy support for a browser app's credentials. For a Worker-hosted agent, check package imports and run a local Worker build before choosing the runtime.

Test the features in use: streaming, tool calls, cancellation, and recovery. Save enough state to resume without repeating completed actions.

## models.dev

Use the JSON catalog for names, capabilities, context limits, and prices:

| Endpoint | Contents |
| --- | --- |
| `https://models.dev/api.json` | Provider-specific models and serving details |
| `https://models.dev/models.json` | Facts about the underlying models |
| `https://models.dev/catalog.json` | Both |

Add `?type=decision` for decision models or `?type=all` for the complete catalog. Clef and Clef Flash appear under provider `cloudflare-workers-ai`.

Store the provider ID and model ID together. Use `canonical_model_id` to group providers serving the same underlying model. Show display names in the UI and send the model ID in requests.

Filter the catalog to providers supported by the runtime and models available to the connected account. Account-specific catalogs, such as ChatGPT's, determine which models that account can use. models.dev can supply additional metadata.

Cache a validated catalog with a fetch date and keep the last working copy if a refresh fails. Leave missing prices and capabilities unknown rather than inventing defaults. Map records into Pi's model types explicitly, using Pi's provider information for the request protocol.

## Workers AI

Use Workers AI through an `AI` binding declared with `bindings.ai()`, or call its API from a server.

The current daily allowance is **10,000 Neurons**, resetting at **00:00 UTC**. Each model uses a different amount of this compute allowance. Free-plan requests stop at the limit; paid overage costs `$0.011` per 1,000 Neurons. Some models require a paid plan. Inference during local development uses the same service allowance.

### Clef and Clef Flash

These models answer typed questions about supplied data and return probabilities. They fit classification, routing, and scoring tasks.

- `@cf/cloudflare/clef-flash`: 9B, `$0.09` per million input tokens. Start here for quick decisions.
- `@cf/cloudflare/clef`: 27B, `$0.24` per million input tokens. Use it when evaluation shows a useful improvement.
- Both support a 65,536-token context and 1–64 questions per request.

```ts
const result = await env.AI.run('@cf/cloudflare/clef-flash', {
  model: 'clef-flash',
  state: supportRequest,
  questions: {
    urgent: { type: 'noul', instructions: 'Does this need urgent attention?' },
    team: {
      type: 'choice',
      instructions: 'Which team should handle this?',
      criteria: { billing: 'Payments and invoices', technical: 'Errors and outages' },
    },
  },
})
```

`noul` returns a yes probability, `choice` returns an option with probabilities, and `score` returns a weighted score for an ordered set of criteria. Evaluate decisions against labelled examples and choose how the application handles uncertain results. Keep access checks in application code.

The current input schema accepts embedded images. Remote image URLs are unsupported, and long text may be truncated to fit the context.

## Sources

- [Pi Agent Core](https://github.com/earendil-works/pi/tree/main/packages/agent)
- [Pi Agent Core changelog](https://github.com/earendil-works/pi/blob/main/packages/agent/CHANGELOG.md)
- [Pi 1.0.3 metadata](https://registry.npmjs.org/%40earendil-works%2Fpi-agent-core/1.0.3)
- [models.dev API](https://github.com/sst/models.dev/blob/dev/README.md)
- [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/)
- [Clef](https://developers.cloudflare.com/workers-ai/models/clef/)
- [Clef Flash](https://developers.cloudflare.com/workers-ai/models/clef-flash/)
