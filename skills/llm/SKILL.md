---
name: Building with language models
description: Use when writing or reviewing code that calls a language model, including chat features, agents, tools, prompts, background generation, evals, and test scripts. Lists the outdated limits and habits that make AI features worse, with what OpenCode does instead.
---

# Building with language models

A lot of example code for language models was written for small, unreliable models with short context windows. Copying it leaves a current model too little room to think and too few steps to finish. The patterns below are the common ones. When you aren't sure what a sensible value or behavior is, do what OpenCode does. If the app uses the OpenCode SDK, check whether the SDK already handles it.

## Before building

- Look up the model in the catalog the app uses, such as models.dev. Context window, output limit, and effort levels are data, so don't write them from memory.
- Read the app's existing model calls. Reuse its client, retries, and usage tracking.
- Before adding any limit, name the failure it prevents and what the person sees when it is reached. If you can't, leave it out.

## Limits

- A small output cap. Reasoning usually counts toward `max_tokens: 4096`, so a model can spend it all on thinking and return half an answer or none. A cap doesn't make answers shorter, it cuts them off. Ask for the length you want in the prompt. OpenCode uses the model's own output limit from the catalog, up to 256,000 tokens and what still fits in the context window. For titles and one-off generations it sets no limit, because their reasoning is hard to budget.

  ```ts
  // Before
  { maxTokens: 4096 }
  // After: leave it out. If the API requires a value, use the catalog limit,
  // lowered when the prompt leaves less room in the context window
  { maxTokens: model.limit.output }
  ```

- A cap on steps or tool calls. `maxSteps: 5` stops the model in the middle of the work. Let the loop run until the model stops calling tools. In OpenCode `steps` is an optional agent setting with no limit when unset. When it is set, the last step turns tools off and asks for what was done, what is left, and what to do next.
- A short timeout. A reasoning model can send nothing for minutes and still be working. A 60-second timeout throws that work away, and the retry pays for it again. OpenCode waits 5 minutes for response headers and 15 minutes between chunks, and doesn't limit the whole request. Give the person a stop button.
- Input cut to a guessed size. `text.slice(0, 12000)` drops the end, and the model answers as if it saw everything. Send all of it when it fits the window. Otherwise say what was cut and give the model a way to read the rest.
- A cut-off reply treated as finished. Check the finish reason on every call, including in scripts and evals. OpenCode asks the model to continue in smaller pieces, and reports an error if two continuations are cut off too.

Some limits are right: a provider's hard maximum, a cap on parallel requests that matches your rate limit, a bound on the size of one tool result, and a spending budget. Check the budget before each new call and tell the person when it is reached. Let a call that is already running finish.

## Prompts

- A rule for every past mistake. Long lists of rules compete with each other and with the task. State the goal, who it is for, the facts the model can't know, and what a good result looks like. Give the reason behind a constraint so the model can apply it to cases you didn't list. When output is wrong, read the full request the model received before adding a rule. Often some context is missing, or two instructions disagree.
- Shouting. `CRITICAL: You MUST ALWAYS call search first!!!` makes a model search when it doesn't need to. Write `Search the docs before answering questions about pricing, because prices change often.`
- Examples that get copied. The model repeats an example's wording, length, and structure, and sometimes its facts. Describe what you want first. If you still need examples, use several that differ in everything except the thing they show.
- Recipes for thinking. `Think step by step` and `You are a world-class expert` don't help a reasoning model. Set its effort instead.
- Code's job given to the prompt. Permissions, totals, and IDs belong in code. A firm sentence in a prompt isn't access control.

## Context and caching

- History cut to the last few messages. `messages.slice(-10)` forgets what the person asked for and can separate a tool call from its result. Keep the whole conversation until it nears the window, then summarize the older part. OpenCode keeps about 15,000 tokens of recent conversation word for word next to the summary.
- Changing text at the top. With a timestamp or fresh search results in the system prompt, nothing after them can be read from the cache. Order the prompt from what changes least to what changes most, and append updates to the conversation instead of editing earlier messages.
- Caching left off. Some providers need explicit cache markers. OpenCode places them by default on the last tool, the first and last system parts, and the end of the conversation. Check the cached token count in the usage data to confirm it works.

## Tools

- One tool for every endpoint. Match tools to what the model is trying to do, and describe when to use each one and what it returns.
- Errors that end the turn. Return a failed call to the model as a result it can act on, such as `No file at src/app.ts. Did you mean src/App.tsx?`. OpenCode does this for failed tools, unknown tool names, and invalid JSON. It also repairs input when the schema leaves no doubt, such as `"20"` for a number.
- Results cut without a note. OpenCode's default is 2,000 lines or 50 KiB per result. It keeps the start and the end, says what was cut, and saves the full output to a file the model can read.
- Tools run one at a time. Run independent calls in parallel. OpenCode starts each tool as soon as its call arrives, while the model is still streaming.
- Slow work that gets killed. Move it to the background and tell the model when it finishes. OpenCode does this with shell commands that outlast their timeout, 2 minutes by default.

## Structured output

- JSON fished out of prose. `Return only JSON` followed by `indexOf('{')` breaks on code fences, extra braces, and cut-off replies. Pass a schema through the provider's structured output, or make it the input of a tool the model must call. OpenCode does the second for one-off generations. If the provider rejects a forced tool, it offers the same tool with one sentence asking the model to use it.
- One bad field fails the job. Validate the result, send the validation errors back, and let the model correct them. OpenCode's `llm()` helper makes up to three attempts this way.
- A schema with no room for the truth. If the model must pick `yes` or `no`, it will. Add `unclear` when that is a real answer.

## Models and effort

- A model name from memory. The names you remember are probably old. Look up current ones and keep the choice in one setting.
- The cheapest model by default. Start with one that does the job well on real inputs, then compare a cheaper one. A weak model that needs a long prompt, retries, and a second pass can cost more.
- Invented effort levels. Show the levels the catalog lists for the model, and send the one the person chose. Don't turn `high` into `medium` without saying so.
- `temperature: 0` for reliability. It doesn't guarantee the same answer twice, and some models reject the setting. Keep the provider's default unless you have measured a reason to change it.

## Errors and retries

- One policy for every error. Retry rate limits, overload, and dropped connections with growing delays, and respect the wait the provider asks for. Don't retry an invalid request or a bad key. OpenCode usually retries up to 10 times, but only 3 times after timeouts.
- Resending a request that is too large. It will fail again. Summarize the conversation or remove old media first, as OpenCode does.
- Retries on top of retries. Three attempts each in the SDK, your wrapper, and the job queue make 27 calls. Let one layer own them.
- Silent fallbacks. An empty string, a canned answer, or a different model's answer hides the failure. Say what failed and offer the next action.

## Cost

Record the usage the provider returns for each call, including cached and reasoning tokens, and find out what is expensive before cutting anything. Caching and leaving out irrelevant context save money without making answers worse. Capping output, steps, or effort saves it by doing less of the job.

## Streaming and state

- A spinner until the end. Stream text as it arrives, and show which tool is running. Show when the model is thinking and when a retry is scheduled. OpenCode publishes each retry with its attempt number and time so the interface can show it.
- Stop that only hides the output. Cancel the request and the running tools, keep the text that arrived, and record unfinished tool calls as stopped so the next turn starts from a valid history.
- Work tied to the open page. Save progress on the server, so closing a tab doesn't lose a long run.

## Testing

- Only mocked responses. Mocks test your parsing and state, not whether the prompt works. Run the real model with the production prompt, tools, and settings on inputs people actually send.
- A harness with tighter limits than the app. A small output cap or short timeout in an eval measures the harness. Use the app's own request code, and count cut-off and failed runs separately from bad answers.
- One good run. Output varies, so run a case several times before deciding that a prompt change helped. Check facts, tool calls, and saved state, not exact wording.

## Rereading

Search your change for `max`, `slice`, `timeout`, and words in capitals. For each one, ask what breaks without it. If the only reason is that it felt safer, remove it. Then read one complete request and response from a real run.

OpenCode's defaults change, so check the [source](https://github.com/anomalyco/opencode/tree/dev) before copying a number. Most of them are in `packages/core/src/session/model-request.ts` (output limits), `packages/core/src/session/runner/llm.ts` (the agent loop), `packages/core/src/model-retry.ts`, `packages/core/src/session/compaction.ts`, and `packages/ai/src/schema/options.ts` (timeouts).
