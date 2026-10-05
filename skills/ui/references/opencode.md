---
reviewed: 2026-10-05
review_after: 2027-01-05
---

# What to borrow from OpenCode's desktop UI

The reference is the V2 desktop composer: a large input, a compact toolbar showing selected values, and a quieter project/location/branch row below. The initial screen leaves most of its space empty. That makes the main task obvious without an instruction panel.

The source links below use V2 commit `88dd4417c7e952563c38d7cbf7fa1207e8af41f4`.

## Before opening the menu

The model control displays its selected model name and a chevron, without `Model:`. Agent and reasoning controls display their values too. The control's placement establishes its role.

The composer groups choices that affect the next message. Project and workspace context sits beneath it rather than becoming a second primary panel. The wordmark is low emphasis; there is no feature grid competing with the input.

The variant selector is conditional on there being more than one option. A selector with no meaningful choice adds interaction without helping the task.

## Inside the menu

The model menu has search, provider grouping, selection state, and model management. These details help someone choose a model while keeping the toolbar simple.

Use the same pattern elsewhere: show the current value in the toolbar, then provide enough information to make a choice inside the menu. Use a chevron for a menu that opens, not for static text.

## Supporting details

OpenCode uses a subdued provider logo, short tooltips with shortcuts, and onboarding tips when relevant. Each serves a particular purpose: identifying a provider, teaching a shortcut, or helping someone get started.

Keep explanations close to the choice they help with. Model differences belong in the selection menu; a short action name or shortcut is enough for the toolbar tooltip.

Apply the same layout and wording principles using the host product's colors, type, and spacing. Keep the main task prominent and secondary information quiet but readable.

## Sources

- [Selected model control](https://github.com/anomalyco/opencode/blob/88dd4417c7e952563c38d7cbf7fa1207e8af41f4/packages/app/src/composer/composer.tsx#L58-L136)
- [Composer toolbar and conditional controls](https://github.com/anomalyco/opencode/blob/88dd4417c7e952563c38d7cbf7fa1207e8af41f4/packages/app/src/composer/editor/editor.tsx#L302-L407)
- [New-session hierarchy](https://github.com/anomalyco/opencode/blob/88dd4417c7e952563c38d7cbf7fa1207e8af41f4/packages/app/src/new-session/view.tsx#L49-L104)
- [Model selection menu](https://github.com/anomalyco/opencode/blob/88dd4417c7e952563c38d7cbf7fa1207e8af41f4/packages/app/src/providers/models/select-dialog.tsx#L300-L543)
- [Button tokens and interaction states](https://github.com/anomalyco/opencode/blob/88dd4417c7e952563c38d7cbf7fa1207e8af41f4/packages/ui/src/actions/button/button.css)
- [Accessible names should include visible labels](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html)

When updating this reference, inspect the current `v2` branch and revise examples that changed.
