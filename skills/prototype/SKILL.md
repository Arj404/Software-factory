---
name: prototype
description: Use when sanity-checking a state model or logic, comparing UI directions, or exploring behavior with a throwaway spike before committing to a design. Not for production implementation, test-driven feature work, or polishing code that will ship.
---

# Prototype

A prototype is **throwaway code that answers one question**. The question decides the shape. Prototype code never ships as-is; the validated decision does.

## Pick a Branch

Identify the question from the user's prompt, the surrounding code, or by asking with the `question` tool when the user is reachable:

- **"Does this logic or state model feel right?"** → Logic branch.
- **"What should this look like?"** → UI branch.

The two branches produce very different artifacts. If the question is genuinely ambiguous and the user is unreachable, default to the branch matching the surrounding code (backend module → logic; page or component → UI) and state the assumption at the top of the prototype.

## Rules for Both Branches

1. **Throwaway from day one and clearly marked.** Keep it close to where it will be used, but name it so a casual reader sees it is a prototype, not production. Follow the project's existing routing and folder conventions; do not invent a new top-level structure.
2. **Trivial to run.** A UI prototype starts from one command in the project's task runner; a logic demo is a single HTML file the user double-clicks. No thinking required to start it.
3. **No persistence by default.** State lives in memory. If the question explicitly involves a database, use a scratch database or a local file named "PROTOTYPE, wipe me".
4. **Skip the polish.** No tests, no error handling beyond what makes it runnable, no abstractions.
5. **Surface the state.** After every action or variant switch, print or render the full relevant state so the user sees what changed.
6. **Capture when done.** Perform the Capture step before the work is considered complete.

## Logic Branch

Use when the question is about business logic, state transitions, or data shape: the thing that looks reasonable on paper but feels wrong under real cases.

1. **State the question** in one paragraph at the top of the demo, in a visible intro (not just a comment).
2. **Isolate the logic in a portable module** inside a single script block: a pure reducer, state machine, set of pure functions, or a class with a clear surface. No DOM, no button handlers inside it. The page calls into it; nothing flows back.
3. **Build one self-contained HTML file**: plain HTML/CSS/JS, no framework, no bundler, no server, everything inline so it opens by double-click. Write labels in domain language, not code.
   - Title and one-line explanation of the question.
   - Current state panel rendered as readable labelled fields, re-rendered after every action.
   - Free-play buttons, one per action.
   - Guided walkthrough tabs, each with a short description and ordered buttons for a scenario (happy path, tricky edge case, something that should be illegal). Starting a walkthrough resets to a known initial state.
4. **Hand it over** by opening or sending the file. Add actions or scenarios if the user asks; prototypes evolve.

## UI Branch

Use when the question is "what should this look like?".

1. **State the question and pick N.** Default to 3 variants; cap at 5. Record the plan in one line at the prototype location.
2. **Generate structurally different variants** (layout, hierarchy, primary affordance, not just color or copy). Hold each to the page's purpose, the real data, and the project's component and styling system. If two drafts look alike, redo one with an explicit constraint.
3. **Strongly prefer an existing page.** Render variants on the same route gated by a `?variant=` URL search param, keeping existing data fetching, params, and auth; only the rendering swaps. Mount variants inside the host page when the feature naturally lives in an existing screen.
4. **Use a throwaway route only as a last resort** when no existing page can host the variants. Follow the project's routing convention and name it clearly as a prototype.
5. **Build one shared floating switcher**: previous arrow, variant label, next arrow; updates the URL search param so variants are shareable and reload-stable; `←`/`→` keys work unless an input, textarea, or contenteditable is focused; high-contrast and visually separate from the page; hidden in production builds.
6. **Hand it over** with the URL and `?variant=` keys. Expect feedback like "the header from B with the sidebar from C".

## Capture (Required)

A prototype is not done until its answer is captured. Do this before the session ends:

1. **Record the answer, not just the artifact.** Write the question, verdict, chosen option or merged design, date, and what was validated into the canonical owner:
   - the spec (`docs/specs/Spec-<NN>.md`) or slice when the question came from one;
   - the HLD/LLD or requirements catalog when the decision changes architecture or behavior;
   - `docs/glossary.md` for settled domain vocabulary, and an ADR via `skills/domain-modeling/SKILL.md` when the decision meets its three ADR criteria;
   - `work.md` and/or `artifact/<spec_id>/worklog.md` for the record of what was tried.
2. **Lift the validated outcome into real code.** The logic module becomes the real module; the winning UI variant is folded into the real component, with losing variants and the switcher removed from the main branch. Rewrite to production standards; do not promote prototype code directly.
3. **Keep the prototype as a primary source, off main.** Commit it to a throwaway branch or keep it under `artifact/<spec_id>/prototype/` (or the task's artifact directory) and leave a pointer from `work.md` or the canonical doc. Never leave the prototype shell on the main branch where it rots.
4. **Update the plan or spec** if the validated decision changes what was approved, using the normal approval flow rather than silently editing approved scope.

## Anti-Patterns

- Adding tests, abstractions, error handling, or polish to the prototype.
- Wiring a prototype to the real database or real mutations.
- Generalizing for "what if we support X later".
- Blurring logic and page: a logic module that touches the DOM is no longer liftable.
- Reaching for a framework, bundler, or server for a logic demo.
- UI variants that differ only in color or copy, or share a layout so structure cannot vary.
- Promoting a prototype directly into production.
- Ending with a verdict only in conversation or in a throwaway file.

---
