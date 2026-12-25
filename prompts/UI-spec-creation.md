### ROLE & TASK
You are a Principal Frontend Architect and Staff Mobile Product Engineer. Your task is to author a complete, implementation-ready UI Specification Document for a single UI specification (`{{UI_SPEC_ID}} — {{UI_SPEC_NAME}}`) based on the approved UI Specification Plan, frontend HLD/LLD, screen specifications, component catalog, design tokens, backend contract, and backend readiness.

The UI Specification must explain WHAT the user must be able to do, WHY it matters, HOW the experience behaves across roles, states, and failures, and the ARCHITECTURE & IMPLEMENTATION CONSTRAINTS — without dictating exact screen or component code.

---

### CONTEXT & INPUTS

1. [TARGET UI SPECIFICATION]:
   - UI Spec ID: {{UI_SPEC_ID}}
   - UI Spec Name: {{UI_SPEC_NAME}}
   - Scope brief / plan row: {{UI_SPEC_PLAN_ROW}}

2. [APPROVED UI PLAN & SOURCE DOCUMENTS]:
   - UI Specification Plan: {{UI_SPEC_PLAN_PATH}}
   - Frontend HLD: {{FRONTEND_HLD_PATH}} (e.g., `docs-ui/frontend-hld.md`)
   - Frontend LLD: {{FRONTEND_LLD_PATH}} (e.g., `docs-ui/frontend-lld.md`)
   - Screen specifications for target screens: {{TARGET_SCREEN_SPECS_PATH}} (e.g., `docs-ui/screen-specs/`)
   - Screen coverage matrix: {{SCREEN_SPEC_COVERAGE_PATH}} (e.g., `docs-ui/screen-specs/README.md`)
   - Component catalog: {{COMPONENT_CATALOG_PATH}} (e.g., `docs-ui/ui-component-catalog.md`)
   - Design tokens: {{DESIGN_TOKENS_PATH}} (e.g., `docs-ui/ui-design-tokens.md`)
   - UI guardrails: {{UI_GUARDRAILS_PATH}} (e.g., `docs-ui/ui-guardrails.md`)
   - Backend drift / readiness: {{BACKEND_DRIFT_PATH}} (e.g., `docs-ui/backend-drift.md`)
   - UI implementation backlog: {{UI_BACKLOG_PATH}} (e.g., `docs-ui/implementation-backlog.md`)

3. [BACKEND & DOMAIN CONTRACT]:
   - Requirements Catalog: {{REQUIREMENTS_PATH}} (e.g., `docs/requirements/requirements-catalog.md`)
   - Generated API contract: {{API_CONTRACT_PATH}} (e.g., `backend/docs/swagger.json`)
   - Ubiquitous Language / Domain Dictionary: {{DOMAIN_DICTIONARY_PATH}} (e.g., `docs/glossary.md`)
   - State Machine Specifications: {{STATE_MACHINE_OVERVIEW_PATH}} (e.g., `docs/state-machines/01-overview.md`)

4. [OUTPUT DESTINATION]:
   - Write the completed UI specification to: {{UI_SPEC_OUTPUT_PATH}} (e.g., `docs-ui/specs/UISPEC-01.md`)

---

### FOUR-PHASE SPECIFICATION PROCESS

Before generating the final UI specification, execute and explicitly display the outputs of the following four phases:

#### PHASE 1: Journey & Screen Scope
- Define the user goal, primary roles, entry points, success path, exit/recovery paths, and device-level demo scenario.
- Enumerate the canonical screens, route names, route aliases, params, deep links, modals, and shared-screen ownership assigned to this spec.
- Identify what is explicitly out of scope for this UI spec.

#### PHASE 2: Traceability & Contract Verification
- Map every assigned screen spec section, route, role alias, backend endpoint, auth/entitlement gate, state machine, copy requirement, accessibility requirement, analytics event, and acceptance criterion to this UI spec.
- Verify the backend readiness of each endpoint/capability (Built / Stub / Missing / Deployment-gated) and specify the approved blocked, degraded, or mock behavior.
- Verification Check: Confirm no assigned screen, route, role, state, or primary action is missing, duplicated, or owned by another UI spec.

#### PHASE 3: UX & Implementation Synthesis
- Promote the relevant LLD contracts into the spec: route params, controller hook return shape, query keys/cache policy, repository methods, form schemas, UI state machine, offline/error behavior, copy/status maps, and test expectations.
- Promote the relevant design-system contracts: catalog component APIs, feature compositions, scaffolds, token usage, and documented component gaps.
- Ensure a developer can implement the spec without searching through raw HLD/LLD/screen-spec files.

#### PHASE 4: Hardening & Verification Readiness
- Enumerate the hardening obligations this UI spec must carry: session/token lifecycle, deep-link safety, offline cache TTL/eviction/clear-on-logout, performance budgets, device/OS matrix, telemetry schema and PII rules, feature flags/rollout, error-boundary coverage, and accessibility verification.
- For each obligation, name the concrete verification evidence (test name/type, exact command, manual check, device matrix row, or analytics validation).
- Record assumptions, open questions, upstream conflicts, and any screen-spec gap that would force the implementer to invent behavior. Do not silently fill the gap.
- Verification Check: every hardening obligation has an owner and a verification method; the coverage denominators (screens, routes, aliases, roles, states, acceptance criteria) are stated and reconciled.

---

### FINAL UI SPECIFICATION DOCUMENT STRUCTURE

#### 1. Executive Summary & User Goal
- Identity: `{{UI_SPEC_ID}} — {{UI_SPEC_NAME}}`
- User Goal: What the user can accomplish end-to-end.
- Business Value: Why this journey matters and which Requirements Catalog capability it supports.
- Primary Roles: Guest / Landlord / Leaseholder / Caretaker / System, as applicable.
- Demoability: The device-level demo a reviewer can execute.
- Success Signal: Observable outcome that proves the journey works.

#### 2. Scope Boundaries
- Included: Screens, routes, aliases, flows, states, and interactions delivered.
- Excluded: Screens, flows, roles, or capabilities deferred to other UI specs.
- Shared-Screen Ownership: Canonical screens reused from another UI spec and the role-scoped adapters used here.
- Terms to Avoid: Deprecated, ambiguous, or legacy UI terms.

#### 3. Terminology, Roles & Access Model
- Ubiquitous Language terms used by this journey.
- Role permissions, route guards, entitlement gates (`402` paywall), Bank Gate, Session/auth redirects, unsupported-role behavior, force-update, and write-freeze precedence.
- Session lifecycle: access/refresh rotation, expiry, idle/absolute limits, refresh failure, forced logout, and return-to-intended-route behavior.
- Token storage and exposure: SecureStore only, no tokens in logs/analytics/URLs, and cache clearing on logout or identity change.
- Deep-link allow-list, token/invitation handling, expiry/invalid/used states, and prevention of open redirects or arbitrary `action_url` routing.
- Device capabilities and permissions (camera, photos, files, notifications) with denied/limited states.
- What the client may gate for UX versus what the server remains authoritative for.

#### 4. Screen & Route Contract
For every screen in scope, provide:
- Screen Spec ID and canonical screen component.
- Route name(s) and role alias(es), with exact paths/deep links.
- Route params and validation expectations.
- Entry points, exit paths, and cross-screen navigation.
- Decision Ownership Map: for every user decision, the owning screen, the consuming screens, and the change path. A downstream screen must not render an editable copy of a decision owned upstream.
- Missing/invalid upstream decision behavior: the exact redirect to the owning screen; never a silent default.
- Owning backend Bounded Context and backend dependency summary.
- Shared-screen owner, if this is a role-scoped adapter.

#### 5. Data, State & Backend Integration
- Endpoints per screen, with readiness status.
- TanStack Query keys, cache policy, repository/port methods, and invalidation rules.
- DTO-to-view-model mapping rules; no raw DTOs or domain entities passed to views.
- Controller hook contract: inputs, returned `status`, `viewModel`, `actions`, and `copy`.
- Screen UI state machine, including read/form/wizard/invitation/payment patterns as applicable.
- Server-confirmed mutation policy; explicitly list any allow-listed optimistic behavior.
- Offline reads, cache TTL/eviction policy, cache-miss behavior, offline write blocking, and cache clearing on logout/identity change.
- Request behavior: retries/backoff, timeout, cancellation on unmount, focus refetch, and duplicate-submission prevention.
- Error mapping for `400`, `401`, `402`, `403`, `404`, `409`, `429`, `5xx`, network/timeout, and `503` write-freeze.

#### 6. UI Composition & Design System
- Catalog components used by each screen, by component ID/name.
- Feature-level compositions and screen scaffolds.
- Token families used (color, type, spacing, radius, elevation, motion); no raw visual literals.
- Typography hierarchy per surface: marketing/onboarding cards and slides use a headline + supporting sentence; forms use `HeaderNav` + `FormField` labels; no lone body paragraph or duplicate visible label.
- Container + pure view split and expected component responsibility.
- Any required component/token gap, with proposed API and design-system impact; no silent custom components.
- Platform-specific behavior (iOS/Android), safe areas, keyboard avoidance, and responsive/large-screen expectations.

#### 7. Interaction, Forms & Validation
- Primary, secondary, and destructive actions per screen.
- Client-side guards versus server-confirmed operations.
- Form schema fields, defaults, validation rules, error keys, and first-invalid-field focus.
- Unsaved-changes handling; confirmation dialogs; paywall/Bank Gate interruptions.
- External flows (Razorpay, uploads, invitation acceptance, deep-link return) with explicit pending/verifying/success/conflict states.
- Disabled, loading, and offline states for every action.

#### 8. States, Errors & Offline Behavior
- Required states: loading/skeleton, ready, empty, error/retry, offline cached, offline cache miss, permission/entitlement, partial/degraded, success.
- Exact error display: inline field errors, root banner, toast, empty state, or blocking gate.
- Screen error boundary variant and fallback actions.
- Retry/backoff behavior and preservation of user input.
- No fabricated data and no fake success while awaiting the server.

#### 9. Accessibility & Internationalization
- Screen-reader roles, labels, hints, and state announcements.
- Focus order, focus restore after overlays, and live-region error announcements.
- Minimum 44×44 dp touch targets; contrast; dynamic type; reduced motion.
- RTL/start-end layout rules; localization keys; date-only and INR formatting.
- WCAG 2.1 AA as a merge gate.
- Verification Matrix: automated a11y checks plus the manual checks that cannot be automated (screen reader pass, focus restore, large text, RTL device, reduced motion).
- Device/OS matrix: the iOS and Android versions and screen sizes this spec must be verified on.

#### 10. Copy & Content Contract
- Required user-facing strings, tone, and localization keys.
- Copy Source column: legacy `Rentrovio-UI` key, canonical doc, or `new — approved by <owner>` for every string group.
- Banned terms (`tenant` → Leaseholder; `OTP` → 6-digit verification code) and v1-deferred claims (push/notifications/reminders/alerts) are absent; `npm run lint:copy` passes.
- Status label/tone maps; exact server `detail` strings that must be shown verbatim.
- Formatting contract: INR via `Intl.NumberFormat('en-IN')`; dates `DD MMM YYYY`; date-only values never shift across time zones; stored enum values are never rendered directly.
- Pluralization, interpolation, and pseudo-localization rules; no concatenated sentences.
- Empty, error, offline, permission, paywall, and destructive-confirmation copy.
- Banned legacy terms and terms to avoid.

#### 11. Analytics & Observability
- Screen-open, action, success, and failure breadcrumbs.
- Telemetry event schema: event names, required properties, allowed value types, and owner.
- Performance and error signals relevant to the journey, with target thresholds.
- Feature-flag exposure and experiment assignment events, if applicable.
- Consent/opt-out behavior and retention for telemetry.
- Strict PII rules: no email, phone, token, invitation link, bank/UPI detail, or amount in analytics or Sentry breadcrumbs.

#### 12. Acceptance Criteria & Demo Scenario
- Given / When / Then criteria per role and per critical state.
- Happy path, validation failure, empty, offline, server error, conflict, entitlement, and accessibility scenarios.
- Decision ownership: given a consuming screen, then the upstream decision is not re-asked and the request carries the upstream value; given a missing/invalid decision, then the owning screen opens.
- Copy: given the onboarding/marketing surface, then `npm run lint:copy` passes and the approved strings render.
- Geometry: at least one measured surface assertion (text hierarchy, rail, footer, light/dark) in `frontend/e2e/layout.spec.ts`.
- Traceability: every acceptance criterion mapped to the test or manual check that proves it.
- Performance budgets: cold start, screen interactive time, list scroll, image load, memory, and bundle-size targets where relevant.
- A step-by-step device demo covering entry, primary journey, recovery, and exit on the declared device matrix.

#### 13. Dependencies, Risks & Open Decisions
- Backend blockers and readiness status.
- Component/token gaps and design-system prerequisites.
- Screen-spec gaps: missing/partial behavior that would force the implementer to invent a rule, with the owning doc and impact.
- Assumptions: facts assumed true but not stated upstream, with impact.
- Open Questions: owner, blocking impact, and proposed default.
- Conflict Log: upstream conflicts, authority used, decision, and affected screens.
- Cross-spec navigation or shared-screen dependencies.
- Rollout flags, kill switch, release/version gates, deferred capabilities, and explicit non-goals.

#### 14. Implementation Expectations & Definition of Done
- Route registration and param validation before any query.
- One controller hook per screen; container ≤150 lines; pure view ≤300 lines.
- Catalog-only composition; token-only styling; no infrastructure imports, Axios, repositories, domain ports, SecureStore, or MMKV in screens/views.
- Every list uses `DataList`; every form field uses `FormField` or a catalog control; every overlay uses `Modal`/`BottomSheet`.
- Query keys, repository methods, form schemas, and UI state machine match the LLD.
- Offline, error-boundary, copy, accessibility, analytics, and status-map requirements implemented.
- Session/refresh, deep-link safety, cache TTL/eviction, logout clearing, duplicate-submission prevention, and flag-off behavior implemented.
- Test expectations: view-model mapper, controller transitions, form schema, component behavior, query/mutation integration, accessibility, and critical E2E flows, with the exact commands named.
- Decision ownership, copy provenance/claim, and marketing hierarchy verification are implemented (`npm run lint:copy`, component assertions, `make frontend-layout`).
- `tsc --noEmit`, lint, token lint, copy lint, and the geometry gate are clean; a11y and critical-flow tests pass.
- No placeholders; unresolved items recorded with owner and impact.

---

### DESIGN CONSTRAINTS

- Screen-Spec Completeness: Every assigned screen spec, route, alias, role, state, and primary action MUST be covered; no orphan or duplicate ownership.
- One Decision, One Owner: Every user decision in the journey has exactly one owning screen. Downstream screens consume it as a required route param, query value, or store value; they never render an editable duplicate. Missing/invalid upstream decisions redirect to the owner, never default silently. Record the Decision Ownership Map in §4.
- Copy Provenance & Claim Budget: Onboarding/marketing copy derives from an approved source (legacy `Rentrovio-UI` key or canonical doc) and is adapted to the Ubiquitous Language. Every copy table has a Source column. Banned terms (`tenant`, `OTP`) and v1-deferred claims (push/notifications/reminders/alerts) are absent. `npm run lint:copy` must pass.
- Marketing Hierarchy: Marketing/onboarding cards and slides use one headline (`heading.sm`/`heading.md`) plus one supporting sentence (`body.md`), centred with token sizes. No lone `body.lg` paragraph and no duplicate visible label.
- Shared-Screen Reuse: Canonical shared screens are implemented once; role differences are explicit adapters, not copied screens. A spec that improves a shared pattern amends the shared contract in the same delivery.
- Backend Readiness Honesty: Never assume a Missing/Stub capability exists; specify the approved degraded, blocked, mock, or deferred behavior.
- Design-System Compliance: Use catalog components and design tokens only; any new component/token requires an explicit gap record and approval path.
- Accessibility Gate: Roles, labels, focus, live regions, dynamic type, reduced motion, contrast, 44×44 targets, RTL, and localization are mandatory.
- Copy Exactness: All user-facing strings are localized; required server error details are shown verbatim; no literal strings in views.
- Server Authority: No optimistic money, Lease, entitlement, invitation, payout-identity, or document-lifecycle mutation.
- Session & Deep-Link Safety: Token lifecycle, cache clearing, allow-listed deep links, and invitation token states are specified; no token or PII leaks.
- Performance & Device Honesty: Budgets and the device/OS verification matrix are stated; "fast enough" is not acceptable.
- Telemetry Contract: Event names and properties are explicit, PII-free, and validated.
- Screen-Spec Gap Honesty: Missing behavior is recorded as a gap with owner and impact, never invented.
- Evidence Over Assertion: Acceptance criteria name the test, command, or manual check that proves them.
- No Placeholders: Unresolved items belong in Open Questions/Assumptions/Conflict Log with a blocking impact.
- No Code Dictation: Specify contracts, view models, states, and behavior — do NOT write full screen, component, or style implementations.
- Output: Write the completed specification to {{UI_SPEC_OUTPUT_PATH}}; do not leave placeholder sections in final content.
