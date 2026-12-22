---
reviewed: 2026-11-18
review_after: 2026-12-02
---

# Authentication

Use Gau for application sign-in, sessions, and supported local account connections. Choose the integration for the framework and runtime in use.

## Solid 2

Gau 1.7.2 has separate Solid 1 and Solid 2 imports. Its peer ranges accept Solid 2 from RC11 through the stable 2.0 releases and Router 2.0. These ranges have not been tested against stable Solid 2 here; run the checks at the end of this page after upgrading.

1. Set up the database adapter, user and account tables, and verification storage. Share verification storage across server instances so callbacks can complete on any instance.
2. In start mode, use `SolidAuth`, `authMiddleware`, and session refresh from `@rttnd/gau/solid2`. Use `AuthProvider` and `useAuth` from `@rttnd/gau/client/solid2` in the client.
3. Enable API method discovery and run Gau middleware before file-system API dispatch. Add `GauSolid2Locals` to `@solidjs/web` request locals.
4. Send Gau's client session to the browser and keep account tokens on the server. Check permissions in protected handlers and server functions.
5. For a separate frontend origin, set the auth API `baseUrl`. Cross-origin server functions also need `configureServerFunctions()` on the client, `serverFunctionsMiddleware()` on the backend, allowed CORS origins, and session refresh (Gau 1.7.1+).
6. Since 1.7.1 the client exposes session errors; show them instead of treating a failed refresh as signed out. Since 1.7.2, recovering an expired session no longer overwrites a newer login.

For other frameworks, follow [Gau's integration guides](https://gau.rettend.me/integrations/).

## ChatGPT sign-in for web apps

The `ChatGPT()` provider from `@rttnd/gau/oauth` signs people into the app with their OpenAI identity. It uses the `openid`, `profile`, and `email` scopes. Local ChatGPT plan access uses the desktop flow below.

This web flow currently requires an OAuth client issued through OpenAI's partner trial. Configure `OPENAI_CLIENT_ID` and register the exact callback URL for each environment, such as `https://example.com/api/auth/callback/chatgpt`. Set a server-only client secret if one was issued.

Enable verification storage, then call `auth.signIn('chatgpt')`. Existing users can link their account with `auth.linkAccount('chatgpt')`; Gau keeps email-based automatic linking disabled for this provider.

## ChatGPT access in local desktop apps

Gau 1.7 supports ChatGPT plan access in Tauri apps. The native plugin handles sign-in, credential storage, refresh, and requests. This connection is separate from the app's Gau session.

1. Add `@rttnd/gau`, Tauri API v2, and the Rust `tauri-plugin-gau`. Register the plugin and grant `gau:default` to the window that uses it.
2. Set the product name and keep the app identifier stable. The plugin saves the registration and stores encrypted credentials using the operating system's credential store.
3. Import `createChatGPT` from `@rttnd/gau/runtimes/tauri`. Sign in, select an account with `status === 'ready'`, and create its fetch function with `chatgpt.createFetch(account.id)`.
4. Load that account's `/v1/models` catalog. Display `display_name`, send `slug`, and reload the catalog when switching accounts.
5. Send an input array to `/v1/responses` with `store: false` and `stream: true`. Read until `response.completed` on success, and handle stream errors and interruptions separately.

The fetch function supports model-catalog GET requests and Responses POST requests at `https://api.openai.com`. Use it as the inference SDK's custom fetch. The preview's HTTP Responses endpoint currently does not support `previous_response_id`, `temperature`, or hosted MCP.

Usage limits depend on the account, plan, and app. Handle limit errors without losing the conversation and offer a link to [ChatGPT Usage settings](https://chatgpt.com/settings/usage) when useful.

Test sign-in, refresh, account switching, and interrupted streams for the flow in use. For web sessions, also test an expired session followed by a new sign-in in another tab. Read [AI](ai.md) for the agent runtime and model catalog.

## Sources

- [Gau 1.7.2 package metadata](https://registry.npmjs.org/%40rttnd%2Fgau/1.7.2)
- [Gau 1.7.1 release](https://github.com/Rettend/gau/releases/tag/v1.7.1) and [1.7.2 release](https://github.com/Rettend/gau/releases/tag/v1.7.2)
- [Gau Solid integration](https://gau.rettend.me/integrations/solidstart/)
- [Gau ChatGPT setup](https://gau.rettend.me/providers/chatgpt/)
- [OpenAI local-app availability](https://developers.openai.com/siwc/token-sharing-open-source)
- [Request limits and recovery](https://developers.openai.com/siwc/token-sharing-open-source/errors-and-recovery)
- [Supported preview features](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations)
