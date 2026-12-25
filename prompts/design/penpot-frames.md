# Prompt: generate Penpot frames for a delivered screen

Use this prompt with an agent that has the Penpot MCP server connected and the
**Rentrovio Mobile — Delivered Screens** file open in a Penpot tab.

Replace only the two placeholders at the top. Do not paste multiple screens into
one run unless the agent has already completed the library.

---

You are generating Penpot frames for the Rentrovio mobile app. Work only inside
the Penpot file **Rentrovio Mobile — Delivered Screens**.

**Screen:** `<SPEC-ID>` (`<screen name>`)
**States to draw:** `<primary | all | comma-separated state names>`

## Read first, in this order

1. `docs-ui/design/penpot-protocol.md` — the binding frame protocol.
2. `docs-ui/design/delivered-screens.json` — find your screen object.
3. The screen's `spec` path from that object.
4. The screen's `copySource` plus `frontend/src/shared/i18n/en.json`.
5. `docs-ui/ui-design-tokens.md` and `docs-ui/ui-component-catalog.md` only if
   the protocol leaves a value or component ambiguous.

Do not read or change application code. This task is design-only.

## Preconditions

- Confirm the Penpot MCP server is reachable and list the connected session.
- Run `high_level_overview` and `penpot_api_info` before writing anything. Do not
  guess Penpot API method names.
- Confirm the file has `_Library` and the page named in the screen object.
- If `_Library` has no components, stop and build the library first using
  §6 of the protocol.

## Rules

- Draw exactly the states requested; do not invent a state that is not in the
  registry.
- Use only the copy found in `en.json` or the screen's `*.copy.ts`. If a string
  is missing, stop and report it.
- Use only `_Library` color styles, text styles, and components. No raw hex, no
  ad-hoc spacing, no new component variants.
- Use the `390 × 844` canvas and the layout values in the protocol.
- Name each frame `RTV-<SPEC-ID> <STATE>`.
- Put a `NOTES <SPEC-ID>` block outside each frame with `spec:`, `source:`,
  `state:`, and any `frameNotes` caveat.
- Annotate any visual control smaller than `44 × 44` with its touch target.
- Never add push, reminder, alert-delivery, admin, or money-computation
  affordances.
- Use placeholder sample data only; no real personal data, tokens, or bank
  details.

## Steps

1. List the pages and confirm the target page exists.
2. List the components in `_Library` and report any missing ones from the
   screen's `composition`.
3. Create one frame per requested state, in registry order.
4. Compose each frame top to bottom: safe area, `HeaderNav` (if present),
   scrollable content, sticky action.
5. Place the exact copy. Keep punctuation, curly quotes, ellipses, `en-IN`
   grouping, and `DD MMM YYYY` dates.
6. Create the `NOTES` block.
7. Re-read each frame against the spec's **States**, **Composition**, and
   **Copy** sections.
8. Report:
   - frames created (names)
   - components or styles missing
   - copy that could not be found
   - any spec ambiguity you refused to guess

## Acceptance

A frame is accepted only when it passes §11 of the protocol. If it fails, fix
it before starting the next state.
