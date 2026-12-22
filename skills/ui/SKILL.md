---
name: UI and writing
description: Use when building or reviewing UI, and when writing or editing text people will read, such as labels, errors, empty states, docs, READMEs, and release notes. Lists the habits that make screens and prose look generated, with a fix for each.
---

# UI and writing

Everything on a screen and every sentence should help someone do the task or understand the state. The patterns below are the common ways generated UI and text fail at that. They are easy to miss in your own draft, so reread it with them in mind. They are guides, not rules: keep something that matches a pattern when it helps the person.

## Before building

- Read nearby screens, components, design tokens, and docs. Reuse the product's components, words, and density. An existing design system wins over anything in this guide.
- Name the main task, the state the person needs to see, and the next action. Build the loading, empty, error, and partial-success states the task needs.

## Screens

- Text leaked from the prompt or the code. Screen text is about the person's task. Remove mentions of the stack, the architecture, and the requirements you were given: `Built with Solid`, `Runs entirely in your browser`, `Real data, no mocks`. Name things by what they mean to the person, not by the field or job behind them: `Create record` → `Add customer`, `Job queued` → `Waiting to upload`.
- Labels above headings. A small uppercase or monospace tag, a section number, or `//` over a heading says nothing the heading doesn't: `02 // CONFIGURATION` above `Settings`. Delete it.
- Badges for the normal state. `Active`, `Live`, `Synced`, `Verified`, and pulsing dots on things that are always that way. Show a badge when the state is unusual or changing: `Offline`, `Syncing 3 files`. Animate only work in progress.
- A card around everything. Group with spacing, alignment, and type size before adding a border, card, or divider. Nested cards and a card around a single control are rarely needed.
- Emoji and decorative icons. Leave emoji out of headings, buttons, and labels. Use an icon from the product's set when it makes a control faster to recognize, such as a chevron on a menu. Give icon-only controls an accessible name.
- Marketing copy inside the app. A page title names the content: `Projects`, not `Welcome back! Ready to build something great?`. Sign-in pages and empty states don't need slogans.
- Text that repeats the control. A subtitle that restates the heading, a hint that restates the button, a label that restates a clear value. In a toolbar, `GPT-6 Astra ▾` identifies the model control without `Model:`. Keep the label when the value alone is unclear, such as `High`. If a button needs a sentence to explain it, rename the button.
- Instructions as button labels. A disabled button keeps its action: `Import`, not `Select items to import`. Say what is missing beside it when that isn't obvious.
- Filler in empty space. An empty state needs one action or one short sentence. Leave out invented statistics, feature cards, and sample numbers that look real.
- Decoration with no job. Gradients, glows, blur, shadows, and animation belong where they show state or hierarchy. In a new project with no design system, start with neutral colors and one accent. Don't default to a purple gradient, and don't replace it with the cream background, serif headings, and terracotta accent that has become the second default.
- Content hidden to look tidy. Keep information, state, and actions visible. Don't put ordinary settings in accordions or an `Advanced` section. Tooltips are for optional detail and shortcuts, never essential information. Use an accessible tooltip component, not `title`: it opens on hover and focus, stays open under the pointer, closes with Escape, and respects reduced motion.
- Feedback far from the action. Validation goes by the field and progress by the operation. Offer `Try again` only when retrying can work. When part of an operation succeeded, say what is left to do.

Use semantic controls, visible keyboard focus, readable contrast, comfortable hit targets, and accessible names that include the visible text. Meaning should not depend on color or hover alone.

## Text

This applies to interface text, docs, READMEs, commit messages, and messages to the user.

- Praise in place of a fact. `A streamlined financial experience` → `Track invoices and payments`. Words such as powerful, seamless, robust, comprehensive, intuitive, leverage, unlock, and elevate mark the spot. A synonym doesn't fix it. Say what the thing does, with a number if you have one.
- Defining by what it isn't. `A shared draft, not a copy` → `A shared draft`. `Not just a dashboard, but your command center` → say what it shows. Keep a negation when it is the fact: `Could not save`, `No results`, `This cannot be undone`, `Only admins can publish`.
- A tag on the end of the sentence. `All your invoices, in one place.` → `All your invoices.` `Exports as CSV, ready to share.` → `Exports as CSV.` Keep the ending when it carries a fact, a condition, or a unit.
- Dashes and colons joining clauses. `Sync paused — check your connection` → `Sync paused. Check your connection.` `The result: faster builds.` → `Builds are faster.` Use a period or a comma, not a semicolon in the dash's place.
- Threes and matched pairs. `Fast, reliable, and secure`, `Built for speed, designed for scale`. List the things that are true and matter here, however many there are.
- Reassurance nobody asked for. `Import cancelled. Nothing was changed and your data is safe.` → `Import cancelled.` State a safeguard once, where the risk is real.
- Vague errors and cute waiting. `Something went wrong` → `Could not save your changes`, plus the cause when it is known and the person can act on it: `That name is already taken`. `Hang tight while we crunch the numbers` → `Calculating totals`. Log exception details instead of showing them.
- Warm-up and wrap-up. An opening that restates the heading or announces what the section will cover, a closing that summarizes it, a sentence about how the document is organized. Start with the first fact and stop after the last.
- Leftovers from the conversation. The reader never saw the work. Outside release notes, remove `now`, `new`, `no longer`, replies to an earlier comment, and the story of how you found the answer. `The parser now handles comments correctly` → `The parser handles comments`.
- Clipped fragments. `Link expiry: 15m. Reissue via auth.` → `This link expires in 15 minutes. You can request another one from the sign-in page.` Buttons, labels, and table headers are short. Explanations are complete sentences with their articles and verbs, and no invented abbreviations.
- Words the reader wouldn't use. `Authentication credentials have expired` → `Your session expired. Sign in again.` `Persist configuration` → `Save settings`. Use a technical term when the reader needs it, and the same word for the same thing every time.
- Warnings on routine actions. Deleting a project deserves a confirmation that says what will be removed. Changing a display preference doesn't.

Write headings and labels in sentence case. Address the reader as `you`, and name who acts: `An editor must approve the draft`, not `Approval must be granted`.

## Editing existing text

The facts stay when you shorten or rewrite. Keep every number, limit, condition, exception, and warning. Keep who acts, what the claim covers, and how strong it is: `never` does not become `rarely`, and `this page` does not become `the app`. Cutting a sentence the reader needs is worse than leaving a wordy one.

## Rereading

For each element or sentence, ask what would be harder to do or understand without it. When something matches a pattern, rewrite around the fact. Swapping one stock word or punctuation mark for its neighbor leaves the pattern in place. If a fix dropped something the person needs, put it back. For UI, look at the main task at a narrow width, with long real values, and in its loading and failure states.

[Examples](references/examples.md) has longer before-and-after screens. [The OpenCode composer](references/opencode.md) shows a toolbar that displays selected values without labels.