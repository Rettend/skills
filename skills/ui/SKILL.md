---
name: UI and writing
description: Maximally useful UI without decoration. Write simple, natural text and remove clutter from screens and documentation. Use for layouts, controls, labels, errors, feedback, READMEs, and other public-facing writing.
---

# Maximally useful UI without decoration

Make the task obvious and easy to do. Keep the controls, state, and information people need. Leave out decorative icons, redundant labels, filler text, and panels that only fill space.

Use simple language. Write the way a capable person would explain it to someone else. Keep enough detail to be clear, without explaining what the reader can already see or does not need to know.

## Before building

1. Inspect nearby screens, components, design tokens, and wording. Reuse the product's vocabulary and interaction patterns.
2. Identify the main task, the state the person needs to see, and the next useful action.
3. Read [the OpenCode example](references/opencode.md) for layout and controls, or [examples](references/examples.md) for wording and common screens.
4. Build the complete interaction, including the loading, empty, error, and success states it needs.

## Write for the reader

- **Use the reader's words.** Say `Save changes`, `Choose a model`, or `Could not connect`. Use technical terms when the intended reader needs them, and explain unfamiliar ones where they first appear.
- **Say the concrete thing.** Name what something does or contains. `Track invoices and payments` tells the reader more than `A streamlined financial experience`. Avoid vague praise such as useful, powerful, focused, or intuitive when a specific description would say more.
- **Remove commentary about the writing.** Give the information directly. Readers rarely need a paragraph about how a guide is organized, why an example was chosen, or how carefully the material was prepared.
- **Lead with the useful information.** State what happened, what someone can do, or what they need to know before choosing. Add a next step when it helps and actually works.
- **Keep the meaning when shortening.** Remove repetition and filler. Keep the context that makes a sentence understandable. A few clear sentences are better than compressed fragments or unexplained abbreviations.
- **Write for someone new to the page.** Public text should stand on its own. Leave out the development conversation, research notes, rebuttals, and qualifications that only answer an earlier comment.
- **Explain relevant behavior.** State a real limit where it affects the task. Use warnings for concrete consequences; avoid general caution beside routine actions.
- **Match the format to the content.** Use short labels for controls, sentences for explanations, and lists for actual lists. Add headings when they help someone find information.

## Remove decoration and clutter

- **Show selected values directly.** In a familiar toolbar, `GPT-6 Astra` and a chevron can identify the model control. Add a visible label when a value such as `High` would otherwise be ambiguous.
- **Use icons for recognition.** A chevron marks a menu; a send icon marks an action. Add other icons only when they make something easier to recognize or distinguish.
- **Group with layout first.** Use alignment, spacing, and type before adding another card, border, badge, or heading. Follow the product's existing density.
- **Cut repeated text.** Remove subtitles that repeat headings and instructions that merely describe an obvious control. Put secondary choices in menus or details views.
- **Keep tooltips short.** Use them for an unfamiliar action, a shortcut, or a truncated value. Remove unnecessary explanations rather than moving them all into hover text.
- **Put feedback near the action.** Show validation by the field and progress by the operation. Explain partial success when the person needs to finish something.
- **Let empty space stay empty.** An empty state needs a useful action or a brief explanation, not invented statistics or feature cards.

## Keep the interface usable

Use semantic controls, accessible names that include the visible wording, readable contrast, visible keyboard focus, and comfortable hit targets. Keep necessary form labels. Essential meaning should remain available without color or hover, and secondary actions should work with keyboard and touch.

## Review

For each element or sentence, ask: **What would become harder to understand or do if this disappeared?** Remove what adds no value, and keep what the person needs.

Read the wording as if someone had said it to you. Replace stiff phrases and remove sentences that explain nothing the reader needs. For UI work, check the main task at a narrow width, with long real values, and in loading and failure states.
