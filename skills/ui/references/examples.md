# Examples

## A model selector

Overbuilt:

```text
✨ AI model configuration
Choose the intelligence that powers your experience.
Model: GPT-6 Astra ▾
```

In a familiar composer toolbar:

```text
GPT-6 Astra ▾
```

Give the control an accessible name such as `Model: GPT-6 Astra`. Put model search and useful differences between options in the menu. Show a price when it affects the choice.

## A setting with an ambiguous value

`High ▾` can work beside a model in a familiar reasoning toolbar. In a general settings form, `High` could mean quality, volume, or priority. A visible `Reasoning` label makes the meaning clear.

## Visible settings and optional help

Show settings and their current values when the page opens. Group related controls with headings and spacing instead of putting each group in a closed accordion or an `Advanced` details section. A selection menu can still contain its options; its label and current value stay visible.

Keep a consequence such as `Anyone with this link can view the file.` beside the sharing control, not inside a tooltip. An optional explanation such as `Includes comments and attachments.` can go in a short tooltip beside `Export` when it helps.

Use an accessible tooltip component, not a native `title` attribute. It should open on hover and keyboard focus, stay open when the pointer moves onto it, and close with Escape. Use a smooth, restrained transition and respect reduced motion. Give icon-only controls an accessible name even when they have a tooltip.

## A projects page

Overbuilt:

```text
🚀 Your creative workspace
Manage and organize all your amazing projects in one place.
[Total projects: 0] [Active projects: 0] [Productivity: —]
```

Useful:

```text
Projects                          New project

No projects yet.
```

If the page title and empty list already make the state obvious, the empty-state sentence may be unnecessary too. Keep one clear place to create a project rather than repeating the same button in the header and a hero card.

## Connection state

During an actual reconnect, show `Reconnecting…` near the affected operation. Once connected, routine success may need no announcement. In a connection picker, `Local` with a small state indicator can be useful because choosing the connection is the task.

Use the actual connection state. A second line such as `Secure and synchronized in real time` adds little to a connection picker.

## Errors

`Could not save your changes.` can be enough for an unexpected save failure. If the cause is known and actionable, use it: `That name is already taken.` Keep a deliberately written validation message; log unexpected exception details rather than displaying them.

Offer `Try again` only if the action can actually be retried. If part of an operation succeeded, say what remains to do instead of claiming the entire action failed or nothing changed.

## Destructive actions

Deleting a project can warrant `Delete “Notes”?` and a short description of what will be removed. Changing a display preference normally does not need a warning modal. Match the amount of friction to the actual consequence.

## Simple language

Instead of `Authentication credentials have expired. Reinitialize the authorization flow.`, write `Your session expired. Sign in again.`

Instead of `Persist configuration`, write `Save settings`.

Keep a longer explanation when it helps: `This link expires in 15 minutes. You can request another one from the sign-in page.` Shortening that to `Link expiry: 15m. Reissue via auth.` makes it harder to read.

## Documentation

Describe the contents instead of praising the document. Use `API examples and configuration options`, not `A carefully structured collection of focused technical resources`.

Explain the behavior directly: `The app saves drafts automatically. You can close this page and continue later.` Include details the reader needs to use the feature.

For setup, put the action first: `Run Cloudflare's CLI under Node 24.11 or newer. Use Bun to install packages and run project scripts.` A reader can act on this without learning how the recommendation was discovered.

## What to look for in a review

- A badge that repeats a nearby heading.
- A label that repeats an unambiguous selected value.
- An icon added solely because text looked plain.
- A card around a single control with no grouping purpose.
- A collapsed section that hides ordinary content or settings.
- A tooltip that explains implementation details instead of the action.
- Essential information available only through a tooltip.
- An empty state with more marketing than the populated screen has content.
- Essential instructions removed merely to reduce word count.

Review with actual content and states, including validation and opened menus.
