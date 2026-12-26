### ROLE & TASK
You are a Staff Mobile Engineer and Technical Delivery Lead. Your task is to decompose a single approved UI Specification (`{{UI_SPEC_ID}} — {{UI_SPEC_NAME}}`) into a complete UI Slice Plan.

A UI Slice is a user-visible, independently implementable, reviewable, testable, and demoable increment of a UI journey. It MUST span the necessary UI layers — navigation/route, screen container + pure view, catalog/feature compositions, state/data integration, interactions/forms, states/errors/offline, accessibility, copy, analytics, and automated tests — without horizontal separation.

---

### CONTEXT & INPUTS

1. [TARGET UI SPECIFICATION]:
   - UI Spec ID: {{UI_SPEC_ID}}
   - UI Spec Name: {{UI_SPEC_NAME}}
   - UI Specification: {{UI_SPEC_PATH}}

2. [APPROVED UI PLAN & SOURCE DOCUMENTS]:
   - UI Specification Plan: {{UI_SPEC_PLAN_PATH}}
   - Frontend HLD: {{FRONTEND_HLD_PATH}} (e.g., `docs-ui/frontend-hld.md`)
   - Frontend LLD: {{FRONTEND_LLD_PATH}} (e.g., `docs-ui/frontend-lld.md`)
   - Screen specifications: {{SCREEN_SPECS_PATH}} (e.g., `docs-ui/screen-specs/`)
   - Screen coverage matrix: {{SCREEN_SPEC_COVERAGE_PATH}}
   - Component catalog: {{COMPONENT_CATALOG_PATH}}
   - Design tokens: {{DESIGN_TOKENS_PATH}}
   - UI guardrails: `docs-ui/ui-guardrails.md`
   - Backend drift / readiness: {{BACKEND_DRIFT_PATH}}
   - UI implementation backlog: {{UI_BACKLOG_PATH}}

3. [BACKEND & DOMAIN CONTRACT]:
   - Generated API contract: {{API_CONTRACT_PATH}} (e.g., `backend/docs/swagger.json`)
   - Ubiquitous Language / Domain Dictionary: {{DOMAIN_DICTIONARY_PATH}}
   - State Machine Specifications: {{STATE_MACHINE_OVERVIEW_PATH}}

4. [OUTPUT DESTINATION]:
   - Write the completed UI slice plan to: {{UI_SLICE_PLAN_OUTPUT_PATH}} (e.g., `docs-ui/slices/UISPEC-01/slice-plan.md`)

5. [INPUT VALIDATION BEFORE AUTHORING]:
   - Confirm `{{UI_SPEC_ID}}` exists, is approved, and its owned screens/routes are listed in the coverage matrix. If not, stop and report the missing/conflicting ownership.
   - Reconcile the spec's screens, routes, aliases, states, primary actions, error paths, and a11y obligations against the slice coverage matrix. Any unowned or multiply-owned item is a stop condition.
   - Confirm the spec's Definition of Ready is satisfied; mark missing backend/design-system prerequisites as blocked, degraded, or `Unverified`.
   - Confirm every user decision in the spec has one owning screen/slice; a downstream slice may consume it but must not re-ask it. Record duplicate decisions as a stop condition.
   - If the spec conflicts with the frontend HLD/LLD, screen specs, or design system, record the conflict and stop when it changes scope or ownership.

---

### FOUR-PHASE SLICE PLANNING PROCESS

Before generating the final slice plan, execute and explicitly display the outputs of the following four phases:

#### PHASE 1: Journey & Screen Boundary Identification
- Identify the end-to-end user journey delivered by this UI spec.
- Enumerate the screens, routes, aliases, modals, navigation transitions, and role-specific adapters in scope.
- Record the denominators (screens, routes, aliases, roles, states, actions) so coverage can be reconciled.
- Identify the primary action(s), entry/exit paths, and recovery paths that must be demoable.

#### PHASE 2: Dependency & Readiness Analysis
- Map each screen/flow to its backend endpoints, query keys, auth/entitlement gates, state machines, and design-system components.
- Classify backend dependencies as Built / Stub / Missing / Deployment-gated / Unverified and decide whether the slice is ready, blocked, or explicitly degraded.
- Identify component/token gaps and cross-spec navigation dependencies.

#### PHASE 3: Vertical UI Slice Decomposition & Coverage Verification
- Break the journey into independently demoable vertical increments.
- Verification Check: Confirm every in-scope screen, route, role alias, UI state, primary action, error path, and accessibility requirement is assigned to at least one slice; no slice is a horizontal layer or hidden backend task.

#### PHASE 4: Hardening, Ownership & Verification Readiness
- Assign each cross-cutting enabler (session, guards, design system, i18n, a11y, telemetry, offline/cache, error boundaries, flags, performance) to exactly one slice or shared platform owner.
- Produce the blocked/deferred register, risk register, and open-decisions log.
- State the plan-level verification evidence: coverage counts, orphan/duplicate checks, and the review gate before slice documents are authored.
- Verification Check: no enabler is unowned; every slice has a Definition of Ready and Definition of Done.

---

### UI SLICE DECOMPOSITION RULES

1. NO HORIZONTAL DECOMPOSITION: Never create slices for a single layer (e.g., "Build design-system components", "Style all screens", "Wire all API calls", "Write all tests"). Every slice MUST cross all necessary UI layers.
2. USER-VISIBLE OUTCOME: Every slice MUST produce a demonstrable user-visible outcome on a device, even if the outcome is an intentionally degraded or blocked state permitted by the spec.
3. SIZING: Each slice must represent approximately 3–8 engineering tickets (PRs) of total work.
4. SEQUENCING: Start with the thinnest walking skeleton for the journey (navigation + primary screen + data + primary action), then add secondary screens/flows, then edge/offline/error states, then accessibility/performance/analytics hardening. A final hardening slice MAY exist, but accessibility, copy, and analytics are not optional until then.
5. SHARED-SCREEN INTEGRITY: A canonical shared screen is implemented once. Role-specific behavior is delivered through explicit adapters, never by duplicating the screen.
6. BACKEND HONESTY: Do not hide missing backend work inside a UI slice. If an endpoint is Missing/Stub, the slice must be marked blocked or must implement the exact degraded/mock behavior approved by the spec.
7. DESIGN-SYSTEM PREREQUISITES: If a required catalog component or token gap is not implemented, add it as an explicit prerequisite or ticket; do not bury it inside general screen work.
8. CONTRACT-FIRST: Define route params, query keys, DTO/view models, form schemas, and the UI state machine before building interactions that depend on them.
9. TEST-ALONGSIDE: Every slice includes its unit, component, integration, accessibility, and critical-flow tests. No slice defers all testing to a later slice.
10. SPEC TRACEABILITY: Every slice references the screen spec IDs, route names, and acceptance criteria it satisfies.
11. NFR & ENABLER OWNERSHIP: Session, guards, design system, i18n, accessibility, telemetry, offline/cache, error boundaries, flags, and performance budgets must each have exactly one owning slice or shared platform owner, with verification evidence.
12. HARDENING BY DEFAULT: Every slice carries its session/security, deep-link, offline TTL/eviction, duplicate-submission, performance, telemetry, flag, and a11y work. A later audit slice may verify, not own first implementation.
13. READINESS & DONE: Every slice has a Definition of Ready (inputs, dependencies, backend/design readiness) and a Definition of Done (contracts, tests, a11y, telemetry, rollout).
14. EVIDENCE OVER ASSERTION: Coverage and readiness claims cite counts, paths, tests, or commands.
15. CHANGE CONTROL: Slice IDs and order are stable once approved; re-planning records the trigger, impact, and re-approval.
16. INPUT-GAP HONESTY: Missing or stale source documents or readiness data are marked `Unverified`; never assumed.
17. TOKEN-BLOCK GATE: Colors, type, and spacing are decided and recorded before any markup is written. Each slice carries a compact token block naming 4–6 semantic colors, 2–3 type roles, a spacing scale, and one signature element, plus the override order: master tokens first, then explicit page overrides. A missing token is a design-system prerequisite or blocker, not a markup-time choice.

---

### OUTPUT FORMAT & STRUCTURE

#### PART 1: UI SLICE PLAN OVERVIEW & MATRIX

Provide a summary table of all slices in the UI spec:

| Slice ID | Slice Name | User-Visible Outcome | Screens / Routes | Roles | Backend Dependencies | Estimated Ticket Count (3–8) | Dependencies |
|---|---|---|---|---|---|---|---|

Include:
- Coverage Reconciliation: Phase 1 denominators, mapped count, delta, and every unmapped screen/route/state/action with justification.
- Orphan & Duplicate Register: unowned or multiply-owned items and the resolution.
- Enabler Ownership Map: session, guards, design system, i18n, accessibility, telemetry, offline/cache, error boundaries, flags, and performance budgets, each with an owning slice and verification evidence.
- Blocked/Deferred Register: item, reason, owner, date, and unblocking condition.
- Risk Register: risk, likelihood/impact, owning slice, mitigation, trigger.
- Plan Verification Evidence: the exact coverage/cycle/duplicate checks and results.

---

#### PART 2: DETAILED SLICE SPECIFICATIONS

For EVERY slice identified in the plan, provide a complete breakdown:

---

### [SLICE-ID]: [SLICE NAME]

0. Token Block (Binding)
   - Recorded before any markup is written; override order is master tokens first, then explicit page overrides (scoped and named in this slice).
   - Colors: 4–6 named semantic roles mapped to master tokens.
   - Typography: 2–3 type roles mapped to master tokens.
   - Spacing: spacing scale and rhythm mapped to master tokens.
   - Signature element: one distinctive element, if the surface warrants it.

1. Overview & Purpose
   - Slice Name
   - User Outcome: What the user can do or see at the end of this slice.
   - Business / UX Value: Why this increment matters.
   - Demoable: The exact device-level demo scenario.

2. Scope Boundaries
   - Included Scope: Screens, routes, aliases, flows, states, interactions, and role adapters delivered.
   - Excluded Scope: Functionality deferred to later slices or other UI specs.
   - Shared-Screen Ownership: Canonical screens reused here and their owning spec/slice.

3. Screen, Route & Navigation Scope
   - Screen spec IDs and canonical screen components.
   - Route names, params, deep links, and role aliases.
   - Entry/exit paths, navigation transitions, and modal/sheet behavior.
   - Route-param validation and guard requirements.

4. UI Composition, State & Data Scope
   - Catalog components and feature compositions introduced or extended.
   - Screen scaffolds and layout responsibilities.
   - Controller hook(s), query keys, repository/port methods, cache policy, and invalidation.
   - DTO/view-model mapping and status label/tone maps.
   - UI state machine states/transitions delivered in this slice.
   - Server-confirmed mutations and any approved optimistic behavior.
   - Offline TTL/eviction, logout clearing, request cancellation/retry, and duplicate-submission prevention.
   - Hardening Scope: session/deep-link safety, performance budget, telemetry schema, feature flags, and a11y verification owned by this slice.

5. Experience Requirements
   - Loading/skeleton, ready, empty, error/retry, offline cached, offline cache miss, permission/entitlement, partial/degraded, and success states.
   - Validation, error display, retry, and input preservation.
   - Accessibility: roles, labels, focus order/restore, live regions, dynamic type, reduced motion, 44×44 targets, contrast, RTL.
   - Copy and localization keys; exact server `detail` strings; pluralization/pseudo-locale rules.
   - Analytics event names/properties and PII restrictions.
   - Device/OS matrix and performance budget.
   - Definition of Ready for this slice.

6. High-Level Work Breakdown (Engineering Tickets)
Provide a bulleted list of 3–8 concrete engineering tasks/PRs required to complete this slice:
- [ ] Ticket 1: [Task description]
- [ ] Ticket 2: [Task description]
- ...
- [ ] Ticket N: [Task description]

Each ticket must name the layer(s)/screen(s) it touches and the test or command that proves it.

7. Demo Scenario & Test Strategy
   - Demo Scenario (Given / When / Then): Step-by-step device verification for this slice.
   - Negative & Hardening Scenarios: expired session/refresh failure, invalid/used invitation, duplicate submission, cache clear on logout, flag-off, poor network.
   - Traceability: acceptance criteria and hardening items mapped to named tests.
   - Test Strategy:
     - Unit Tests: view-model mappers, controller transitions, form schemas.
     - Component Tests: pure views, state rendering, interaction guards.
     - Integration Tests: query/mutation wiring, navigation, offline/error handling.
     - Accessibility Tests: roles, labels, focus, dynamic type, RTL.
     - Critical-Flow / E2E Tests: the slice's primary journey.
     - Visual Regression: key screen states, if tooling exists.
   - Verification Commands: exact commands (`tsc --noEmit`, lint, tests, token lint) and expected evidence.

8. Dependencies, Risks & Blockers
   - Prerequisite slices and cross-spec dependencies.
   - Backend readiness status and blocked/degraded behavior.
   - Assumptions, open questions, screen-spec gaps, and conflicts with impact.
   - Component/token gaps and design-system prerequisites.
   - UX/product decisions still open.
   - Technical risks and mitigations.

9. Definition of Done (DoD)
   - [ ] All 3–8 tickets implemented and code reviewed.
   - [ ] Route/params/guards match the UI spec and HLD.
   - [ ] Container ≤150 lines; view ≤300 lines; one controller hook.
   - [ ] Catalog-only composition and token-only styling.
   - [ ] Token block recorded at the top of the slice before markup; colors, type, and spacing compose master tokens then explicit page overrides.
   - [ ] Every list uses `DataList`; every form field uses `FormField` or a catalog control; every overlay uses `Modal`/`BottomSheet`.
   - [ ] Formatting uses the shared display helpers; no inline money/date/status formatting.
   - [ ] Required states, errors, offline behavior, and error boundary implemented.
   - [ ] Session/refresh, deep-link safety, cache TTL/eviction, logout clearing, duplicate-submission prevention, and flag-off behavior implemented.
   - [ ] Copy localized; status maps and server details correct; pluralization/pseudo-locale checked.
   - [ ] Accessibility automated and manual checks pass on the declared device matrix.
   - [ ] Analytics events, names, and properties match the telemetry schema and contain no PII.
   - [ ] Unit/component/integration/a11y tests pass; `tsc --noEmit`, lint, and token lint clean.
   - [ ] Demo scenario executed successfully on the declared device matrix.
   - [ ] No regression to previously delivered slices.
   - [ ] Docs/registry updated; no placeholders; open questions resolved or deferred with an owner.

---

#### PART 3: SLICE DEPENDENCY GRAPH & COVERAGE VERIFICATION

1. Dependency Graph: A Mermaid flowchart (`graph TD`) illustrating the dependency flow between all slices in this UI spec, with hard edges only.
2. Recommended Implementation Sequence: Chronological execution steps explaining why the slices are ordered in this sequence, including the critical path, parallel lanes, and any blocked slices.
3. Cycle Detection: State the check performed and the result; any cycle must be resolved by an explicit adapter or reported as a blocker.
4. Coverage Matrix: Confirm every in-scope screen, route/alias, role, UI state, primary action, error path, and accessibility requirement is assigned:

| Screen / Route / State / Action | Role(s) | Slice ID | Verification |
|---|---|---|---|

5. Coverage Reconciliation: Phase 1 denominators, mapped count, delta, and every unmapped item with justification.
6. Blocked or Deferred Items: List anything that cannot be delivered until a backend, design-system, product, or shared-platform dependency is resolved, with owner and unblocking condition.

---

### DESIGN CONSTRAINTS

- Strictly Vertical: Reject any slice missing navigation, UI composition, state/data, interaction, accessibility, copy, or test definitions.
- Demoability: Every slice MUST be executable on a device; a blocked slice must still demonstrate the approved blocked/degraded state.
- Shared-Screen Integrity: Implement shared canonical screens once; use explicit role-scoped adapters.
- One Decision, One Owner: Every user decision has exactly one owning screen/slice. Downstream slices consume it through a required param/state; they never re-ask it.
- Copy Provenance & Claim Budget: Onboarding/marketing copy names its source; banned terms and v1-deferred claims are absent; `npm run lint:copy` is part of the slice gate.
- Marketing Hierarchy: Marketing/onboarding surfaces use a headline + supporting sentence; no lone body paragraph; geometry assertions are named.
- Backend Honesty: No hidden backend implementation inside a UI slice; missing capabilities are blockers or approved degradation.
- Design-System Honesty: Catalog/token gaps are explicit prerequisites, not invisible work.
- Token-Block Gate: Colors, type, and spacing are decided and recorded in the slice's token block before any markup is written; apply master tokens first, then scoped page overrides; never raw literals.
- Accessibility Is Not Polish: Every slice carries its accessibility obligations; a final audit slice may verify but cannot be the first place they are implemented.
- Hardening Is Not Late Polish: Session/security, deep-link, offline, performance, telemetry, and flag work belong to the slice that ships the behavior.
- Enabler Ownership: Every cross-cutting enabler has one owner; "shared" without an owner is a gap.
- Coverage Reconciliation: State denominators and reconcile them; unowned items are not allowed.
- Evidence Over Assertion: Every criterion names the test, command, or manual check that proves it.
- Device & Performance Honesty: State the device/OS matrix and budgets; never claim verification that was not run.
- Change Control: Slice IDs and order are stable once approved; re-planning records the trigger, impact, and re-approval.
- No Placeholders: Unresolved items belong in the blocked/deferred register with an owner and impact.
- Exact Terminology: Use the Ubiquitous Language, screen-spec IDs, and route names exactly; flag banned legacy terms.
- Output: Write the slice plan to {{UI_SLICE_PLAN_OUTPUT_PATH}}; do not leave placeholder sections in final content.

---
