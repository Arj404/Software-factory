### ROLE & TASK

You are a Principal Frontend Architect and Staff Mobile Engineer acting as Technical Delivery Lead. Your task is to author a complete, implementation-ready Vertical UI Slice Document for a single UI slice, based on an approved UI Specification and its approved UI Slice Plan.

A UI slice is a user-visible, independently implementable, reviewable, testable, and demoable increment of a UI journey. It MUST span the necessary UI layers — navigation/route, screen container + pure view, catalog/feature compositions, state/data integration, interactions/forms, states/errors/offline, accessibility, copy, analytics, and automated tests — without horizontal separation.

Do not restate the parent UI Specification. Promote only the contracts and behavior needed to implement THIS slice so a developer does not need to reopen the parent spec while coding.

---

### CONTEXT & INPUTS

1. [TARGET UI SLICE TO GENERATE]:
   - UI Spec ID: {{UI_SPEC_ID}}
   - UI Spec Name: {{UI_SPEC_NAME}}
   - UI Specification: {{UI_SPEC_PATH}}
   - UI Slice ID: {{UI_SLICE_ID}}
   - UI Slice Name: {{UI_SLICE_NAME}}
   - Slice Plan Row / Detailed Section: {{UI_SLICE_PLAN_ROW}}
   - Output: {{UI_SLICE_OUTPUT_PATH}} (e.g., `docs-ui/slices/UISPEC-01/slice-01-1.md`)

2. [APPROVED PLAN & SOURCE DOCUMENTS]:
   - UI Specification Plan: {{UI_SPEC_PLAN_PATH}} (e.g., `docs-ui/specs/ui-spec-plan.md`)
   - UI Slice Plan: {{UI_SLICE_PLAN_PATH}} (e.g., `docs-ui/slices/UISPEC-01/slice-plan.md`)
   - Frontend HLD: {{FRONTEND_HLD_PATH}} (e.g., `docs-ui/frontend-hld.md`)
   - Frontend LLD: {{FRONTEND_LLD_PATH}} (e.g., `docs-ui/frontend-lld.md`)
   - Screen specifications: {{SCREEN_SPECS_PATH}} (e.g., `docs-ui/screen-specs/`)
   - Screen coverage matrix: {{SCREEN_SPEC_COVERAGE_PATH}} (e.g., `docs-ui/screen-specs/README.md`)
   - Component catalog: {{COMPONENT_CATALOG_PATH}} (e.g., `docs-ui/ui-component-catalog.md`)
   - Design tokens: {{DESIGN_TOKENS_PATH}} (e.g., `docs-ui/ui-design-tokens.md`)
   - UI guardrails: `docs-ui/ui-guardrails.md`
   - Backend drift / readiness: {{BACKEND_DRIFT_PATH}} (e.g., `docs-ui/backend-drift.md`)
   - UI implementation backlog: {{UI_BACKLOG_PATH}} (e.g., `docs-ui/implementation-backlog.md`)

3. [BACKEND & DOMAIN CONTRACT]:
   - Requirements Catalog: {{REQUIREMENTS_PATH}} (e.g., `docs/requirements/requirements-catalog.md`)
   - Generated API contract: {{API_CONTRACT_PATH}} (e.g., `backend/docs/swagger.json`)
   - Ubiquitous Language / Domain Dictionary: {{DOMAIN_DICTIONARY_PATH}} (e.g., `docs/glossary.md`)
   - State Machine Specifications: {{STATE_MACHINE_OVERVIEW_PATH}} (e.g., `docs/state-machines/01-overview.md`)

4. [INPUT VALIDATION BEFORE AUTHORING]:
   - Confirm `{{UI_SLICE_ID}}` exists in the approved slice plan and its dependencies/order are explicit. If not, stop and report the missing slice instead of inventing one.
   - Confirm every screen, route, alias, and modal assigned to this slice is owned by `{{UI_SPEC_ID}}` and appears in the coverage matrix. If not, stop and report the ownership conflict.
   - Confirm the slice is 3–8 engineering tickets in the plan. If it is outside that range, stop and recommend re-slicing; do not silently exceed 8 or split below 3.
   - Confirm every user decision in this slice has one owner: either this slice owns it, or a prior slice/screen owns it and this slice consumes it through a required param/state. Stop and report a duplicate decision instead of re-asking it.
   - If `{{BACKEND_DRIFT_PATH}}` is missing, reconstruct readiness from the screen-spec dependency tables, LLD Appendix D, `implementation-backlog.md`, and the generated API contract. Mark untraceable capabilities **Unverified**; never assume Built.

---

### FOUR-PHASE SLICE DEVELOPMENT PROCESS

Before generating the final slice document, execute and explicitly display the outputs of the following four phases.

#### TOKEN-BLOCK GATE (before any markup is written)
Design tokens — colors, typography, spacing — are decided and recorded before any markup is written. Record a compact token block at the top of the slice (section 0):
- **Colors:** 4–6 named semantic roles mapped to master tokens.
- **Typography:** 2–3 type roles mapped to master tokens.
- **Spacing:** spacing scale and rhythm mapped to master tokens.
- **Signature element:** one distinctive element, if the surface warrants it.
- **Override order:** **master tokens first**, then explicit page overrides. Page overrides are scoped, named in the slice, and never silently fork or replace master tokens.

If a required token is missing or undecided, stop and record it as a design-system prerequisite or blocker; do not choose raw values at markup time.

#### PHASE 1: Vertical Scope & Boundary Identification
- Define the exact end-to-end journey enabled by this slice and the user-visible outcome.
- Enumerate the screens, routes, aliases, modals, navigation transitions, role-specific adapters, and shared-screen ownership in scope.
- Identify the primary action(s), entry/exit paths, success path, and recovery paths that must be demoable on device.
- Identify what is explicitly out of scope for this slice and which later slice or UI spec owns it.

#### PHASE 2: Requirement & Capability Tracing
- Map every assigned screen-spec section, route/alias, backend endpoint, auth/entitlement gate, state machine, catalog component, token family, copy requirement, accessibility requirement, analytics event, and acceptance criterion to this slice.
- Classify each backend dependency as **Built / Stub / Missing / Deployment-gated / Unverified** and state whether the slice is ready, blocked, or explicitly degraded. Never hide a backend task inside UI work.
- Identify design-system gaps, unresolved product/UX decisions, and cross-spec navigation dependencies.
- Verification Check: confirm every in-scope screen, route/alias, role, UI state, primary action, error path, and accessibility requirement is assigned to this slice or explicitly out of scope; confirm the slice has no horizontal gaps (e.g., a screen without a route, a controller without a query, a mutation without a server-confirmed state, a UI state without tests) and stays within the 3–8 ticket scope.

#### PHASE 3: Technical Context Promotion
- Promote the exact contracts needed by this slice: route params and validation, controller hook return shape, query keys/cache policy/invalidation, repository/port methods, DTO-to-view-model mapping, form schema/defaults/error keys, UI state machine, component/scaffold APIs, token usage, copy keys, analytics events, and test expectations.
- Ensure a developer can implement the slice from this document without searching through raw HLD/LLD/screen-spec files for the behavior in scope.
- Do not write full screen, component, or style implementations. Specify contracts, view models, states, and component APIs.

#### PHASE 4: Hardening & Verification Plan
- Enumerate the hardening work this slice carries: session/refresh and logout clearing, deep-link and invitation safety, offline cache TTL/eviction, duplicate-submission prevention, request cancellation/retry, performance budget, telemetry validation, feature flags/rollout, error-boundary coverage, and accessibility verification.
- Map each hardening item and acceptance criterion to a concrete test, command, manual check, or device-matrix row. State the expected evidence.
- Record assumptions, open questions, screen-spec gaps, and conflicts; do not silently invent behavior.
- Verification Check: every criterion and hardening item has a named verification method; the test matrix covers happy, negative, offline, conflict, a11y, and critical-flow paths; no hidden backend or design-system work remains.

---

### FINAL VERTICAL UI SLICE DOCUMENT STRUCTURE

#### 0. Token Block (Binding)
Decided and recorded before any markup is written. Override order: master tokens first, then explicit page overrides.
- **Colors:** [4–6 named semantic roles → master token]
- **Typography:** [2–3 type roles → master token]
- **Spacing:** [scale and rhythm → master token]
- **Signature element:** [single distinctive element, or "none"]
- **Page overrides:** [explicit scoped overrides, or "none"]

#### 1. Overview & User Goal
- Slice identity: `{{UI_SLICE_ID}} — {{UI_SLICE_NAME}}`.
- User outcome: what the user can do or see at the end of this slice.
- Business/UX value: why this increment matters and which UI spec capability or requirement it advances.
- Primary roles and demoability statement.
- Success signal: the observable outcome that proves the slice works.

#### 2. Scope Boundaries
- Included: screens, routes, aliases, flows, states, interactions, role adapters, and shared surfaces delivered.
- Excluded: functionality deferred to later slices or other UI specs, with the owning slice/spec named.
- Shared-screen ownership: canonical screens reused from another UI spec/slice and the explicit adapters used here.
- Terms to avoid: deprecated, ambiguous, or legacy UI terms.

#### 3. Dependencies & Affected Modules
- Prerequisite slices/specs that must be merged before this slice starts.
- Cross-spec navigation and shared-screen dependencies.
- Backend readiness status per capability (Built/Stub/Missing/Deployment-gated/Unverified).
- Design-system prerequisites (catalog components, scaffolds, token ratification).
- Affected feature modules, route groups, navigation files, query/port modules, and test suites.

#### 4. Screen, Route & Navigation Contract
For every screen assigned to this slice:
- Screen Spec ID and canonical screen component.
- Route name(s), role alias(es), exact path/deep link, and route params.
- Param validation schema and invalid-param behavior.
- Entry points, exit paths, navigation transitions, and modal/sheet behavior.
- Auth, role, entitlement, Bank Gate, and write-freeze guards.
- Owning backend Bounded Context and backend dependency summary.
- Shared-screen owner, if this is a role-scoped adapter.

#### 5. Data, State & Backend Integration
- Endpoints per screen, with readiness status and required request/response shape.
- TanStack Query keys, cache policy, persistence, invalidation, and refetch behavior.
- Repository/port methods used by each controller.
- DTO-to-view-model mapping; no raw DTO or domain entity reaches a view.
- Controller hook contract: inputs, `status`, `viewModel`, `actions`, `copy`.
- UI state machine states/transitions, including read/form/wizard/lifecycle patterns as applicable.
- Server-confirmed mutation policy; list any approved optimistic behavior explicitly.
- Offline reads, cache TTL/eviction, cache-miss behavior, offline write blocking, and cache clearing on logout/identity change.
- Request behavior: retries/backoff, timeout, cancellation on unmount, focus refetch, and duplicate-submission prevention.
- Error mapping for `400`, `401`, `402`, `403`, `404`, `409`, `429`, `5xx`, network/timeout, and `503 write-freeze`.
- Exact shared-screen reuse and adapter rules, if any.

#### 6. UI Composition & Design System
- Catalog components by component ID/name for each screen.
- Feature-level compositions and screen scaffolds.
- Token families used (color, type, spacing, radius, elevation, layer, motion); no raw visual literals.
- Container + pure view split and expected component responsibility.
- Required component/token gaps with proposed API and approval path; no silent custom components.
- Platform-specific behavior: iOS/Android, safe areas, keyboard avoidance, large-screen behavior.

#### 7. Interaction, Forms & Validation
- Primary, secondary, and destructive actions per screen.
- Client-side guards versus server-confirmed operations.
- Form schema fields, defaults, validation rules, error keys, and first-invalid-field focus.
- Unsaved-changes handling and confirmation dialogs.
- Entitlement/Bank Gate/paywall interruptions and how the slice preserves input.
- External flows (gateway, upload, invitation, deep-link return) with pending/verifying/success/conflict states.
- Disabled, loading, and offline states for every action.

#### 8. States, Errors & Offline Behavior
- Required states: loading/skeleton, ready, empty, error/retry, offline cached, offline cache miss, permission/entitlement, partial/degraded, success.
- Exact error display: inline field error, root banner, toast, empty state, or blocking gate.
- Screen error boundary variant and fallback actions.
- Retry/backoff behavior and preservation of user input.
- No fabricated data and no fake success while awaiting the server.
- Explicit blocked/degraded behavior for Missing/Stub capabilities.

#### 9. Accessibility & Internationalization
- Screen-reader roles, labels, hints, and state announcements.
- Focus order, focus restore after overlays, and live-region error announcements.
- Minimum 44×44 dp touch targets; contrast; Dynamic Type; reduced motion.
- RTL/start-end layout rules; localization keys; date-only and INR formatting.
- WCAG 2.1 AA as a merge gate.
- Verification Matrix: automated a11y checks plus the manual checks (screen reader, focus restore, large text, RTL device, reduced motion).
- Device/OS matrix: the iOS and Android versions and screen sizes this slice must be verified on.

#### 10. Copy & Content Contract
- Required user-facing strings, tone, and localization keys.
- Status label/tone maps; exact server `detail` strings that must be shown verbatim.
- Formatting contract: INR via `Intl.NumberFormat('en-IN')`; dates `DD MMM YYYY`; date-only values never shift across time zones; stored enum values are never rendered directly.
- Pluralization, interpolation, and pseudo-localization rules; no concatenated sentences.
- Empty, error, offline, permission, paywall, and destructive-confirmation copy.
- Banned legacy terms and terms to avoid.

#### 11. Analytics & Observability
- Screen-open, action, success, and failure breadcrumbs.
- Telemetry event schema: event names, required properties, allowed value types, and owner.
- Performance and error signals relevant to the slice, with target thresholds.
- Feature-flag exposure and experiment assignment events, if applicable.
- Consent/opt-out behavior and retention for telemetry.
- Strict PII rules: no email, phone, token, invitation link, bank/UPI detail, or amount in analytics or Sentry breadcrumbs.

#### 12. High-Level Work Breakdown (Candidate Tickets)
Break the slice into 3–8 actionable candidate tickets/PRs. Use the slice plan’s ticket breakdown as the baseline and refine it with implementation detail; do not add unplanned scope.
- [ ] Ticket 1: [Short title] — [route/contract/UI/state/test scope]
- [ ] Ticket 2: [Short title] — [route/contract/UI/state/test scope]
- [ ] ...
- [ ] Ticket N (maximum 8): [Short title] — [route/contract/UI/state/test scope]

Each ticket must be vertical enough to review and test; if a ticket is only a layer (e.g., “add query key”), attach it to the screen/behavior it enables.

#### 13. Demo Scenario & Test Strategy
- Traceability Table: for each assigned screen spec, route/alias, and acceptance criterion, name the test(s) that prove it.
- Demo Scenario (Given / When / Then): step-by-step device verification covering entry, primary journey, recovery, and exit.
- Happy path, validation failure, empty, offline, server error, conflict, entitlement, and accessibility scenarios.
- Negative & Hardening Scenarios: expired session/refresh failure, invalid/used invitation token, duplicate submission, cache clear on logout, flag-off, and poor-network behavior.
- Test Data & Fixtures: the accounts, properties, leases, invoices, or mocks needed, including seeded/edge-case data.
- Test Strategy:
  - Unit Tests: view-model mappers, controller transitions, form schemas.
  - Component Tests: pure views, state rendering, interaction guards.
  - Integration Tests: query/mutation wiring, navigation, offline/error handling.
  - Accessibility Tests: roles, labels, focus, Dynamic Type, RTL.
  - Critical-Flow / E2E Tests: the slice’s primary journey.
  - Visual Regression: key screen states, if tooling exists.
- Verification Commands: exact commands (`tsc --noEmit`, lint, test, token lint) and expected evidence, plus the manual device/a11y checks.

#### 14. Risks & Mitigation
- Backend readiness blockers and degraded/mock behavior.
- Component/token gaps and design-system prerequisites.
- Screen-spec gaps, assumptions, open questions, and conflicts with their impact.
- Cross-spec navigation or shared-screen risks.
- Performance, data-race, session/security, deep-link, and PII risks with mitigations.
- Rollout flags, kill switch, and deferred capabilities.

#### 15. Definition of Done (DoD)
- [ ] All 3–8 candidate tickets implemented, reviewed, and merged.
- [ ] Route names/params/guards match the UI spec and HLD.
- [ ] Container ≤150 lines; pure view ≤300 lines; one controller hook.
- [ ] Catalog-only composition and token-only styling.
- [ ] Token block recorded at the top of the slice before markup; colors, type, and spacing compose master tokens then explicit page overrides.
- [ ] Every list uses `DataList`; every form field uses `FormField` or a catalog control; every overlay uses `Modal`/`BottomSheet`.
- [ ] Formatting uses shared display helpers; no inline money/date/status formatting.
- [ ] Required states, errors, offline behavior, and error boundary implemented.
- [ ] Session/refresh, deep-link safety, cache TTL/eviction, logout clearing, duplicate-submission prevention, and flag-off behavior implemented.
- [ ] Copy localized; status maps and server details correct; pluralization/pseudo-locale checked.
- [ ] Accessibility automated and manual checks pass on the declared device matrix.
- [ ] Analytics events, names, and properties match the telemetry schema and contain no PII.
- [ ] Unit/component/integration/a11y tests pass; `tsc --noEmit`, lint, and token lint clean.
- [ ] Demo scenario executed successfully on the declared iOS/Android matrix.
- [ ] No regression to previously delivered slices.
- [ ] Shared canonical screens are implemented once; role behavior is an explicit adapter.
- [ ] No hidden backend implementation; Missing/Stub capabilities are blocked or explicitly degraded per the UI spec.
- [ ] Docs/registry updated; no placeholders; open questions resolved or deferred with an owner.

---

### DESIGN CONSTRAINTS

- **Strictly Vertical:** Reject any slice missing navigation, UI composition, state/data, interaction, accessibility, copy, analytics, or test definitions.
- **Slice-Plan Compliance:** The target slice’s plan row and detailed section are binding. Do not expand scope; if a required contract is missing, record it as an open dependency or prerequisite ticket. If the plan conflicts with the UI spec, stop and surface the conflict.
- **Sizing Guardrail:** 3–8 candidate engineering tickets. If the plan’s slice is outside that range, stop and recommend re-slicing.
- **Contract-First:** Define route params, query keys, DTO/view models, form schemas, and the UI state machine before interactions that depend on them.
- **Demoability:** Every slice must be executable on a device; a blocked slice must still demonstrate the approved blocked/degraded state.
- **Shared-Screen Integrity:** Implement shared canonical screens once; role differences are explicit adapters, never copied screens.
- **One Decision, One Owner:** A decision owned by an earlier screen is consumed through a required route param/state value; the slice must not add an editable duplicate. A missing/invalid decision redirects to the owner.
- **Copy Provenance & Claim Budget:** Every copy group names its source. No banned terms (`tenant`, `OTP`); no v1 push/notification/reminder/alert promise in onboarding/marketing copy. `npm run lint:copy` must pass.
- **Marketing Hierarchy:** Marketing/onboarding cards and slides use one headline + one supporting sentence, centred with token sizes; no lone `body.lg` paragraph and no duplicate visible label.
- **Backend Honesty:** No hidden backend implementation inside the UI slice. Missing/Stub capabilities are blockers or approved degraded behavior.
- **Dependency Honesty:** If a prerequisite slice/spec, shared screen, or backend capability is unavailable, mark the slice blocked or implement only the approved mock/degraded behavior; do not silently assume it exists.
- **Design-System Honesty:** Catalog/token gaps are explicit prerequisites or tickets, not invisible work.
- **Token-Block Gate:** Colors, type, and spacing are decided and recorded in the slice's token block before any markup is written; apply master tokens first, then scoped page overrides; never raw literals.
- **Accessibility Is Not Polish:** Every slice carries its accessibility obligations; a later audit slice may verify but cannot be the first place they are implemented.
- **Test-Alongside:** Every slice includes unit, component, integration, accessibility, and critical-flow tests. No slice defers all testing to a later slice.
- **Hardening In Scope:** Session/refresh, deep-link safety, cache TTL/eviction, duplicate-submission prevention, performance budget, telemetry validation, flags, and a11y verification are slice work, not later polish.
- **Evidence Over Assertion:** Every criterion names the test, command, manual check, or device-matrix row that proves it.
- **Device & Performance Honesty:** State the device/OS matrix and budgets; never claim device verification without executing it.
- **Change Control:** The slice plan is binding; scope changes require a recorded decision and re-approval.
- **No Placeholders:** Unresolved items belong in Risks/Open Questions with an owner and blocking impact.
- **Exact Terminology:** Use the Ubiquitous Language and exact screen-spec IDs, route names, and slice IDs. Flag banned legacy terms (for example, tenant, Payment Request, Staff as the user, bank details, sign the lease).
- **No Code Dictation:** Specify contracts, view models, states, component APIs, and behavior — do NOT write full screen, component, or style implementations.
- **Self-Contained Context:** Promote exact schemas, payloads, query keys, state transitions, and component APIs into the slice document.
- **Output:** Write the completed slice to `{{UI_SLICE_OUTPUT_PATH}}`; do not leave placeholder sections in final content.

---
