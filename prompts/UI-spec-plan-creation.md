### ROLE & TASK
You are a Principal Frontend Architect and Mobile UX Program Lead. Your task is to analyze the complete UI documentation set and construct a UI Specification Implementation Plan that decomposes the mobile client into coherent, vertically deliverable UI specifications.

A UI specification is a complete end-to-end user journey or role workspace — not a layer, component, screen, or ticket list. Each UI spec MUST be independently implementable, testable, reviewable, and demoable on device, and MUST span navigation, screens, UI composition, state/data integration, interactions, accessibility, copy, analytics, and tests.

---

### CONTEXT & INPUTS

1. [TARGET UI SCOPE]:
   - Product / app: {{UI_PRODUCT_NAME}} (e.g., Rentrovio mobile client)
   - Platforms: {{UI_PLATFORMS}} (e.g., iOS + Android on React Native / Expo)
   - Roles in scope: {{UI_ROLES}} (e.g., Guest, Landlord, Leaseholder, Caretaker; Admin is out of mobile v1)

2. [UI SOURCE-OF-TRUTH DOCUMENTS]:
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

4. [OUTPUT DESTINATIONS]:
   - UI Specification Plan: {{UI_SPEC_PLAN_OUTPUT_PATH}} (e.g., `docs-ui/specs/ui-spec-plan.md`)
   - Individual UI Specifications (authored later): {{UI_SPECS_OUTPUT_DIR}} (e.g., `docs-ui/specs/`)

---

### FOUR-PHASE PLANNING PROCESS

Before generating the final plan, execute and explicitly display the outputs of the following four planning phases:

#### PHASE 1: Screen & Journey Inventory
- Enumerate every route, screen spec, route alias, deep link, role, entry point, and exit/recovery path.
- Identify shared canonical screens, role-scoped adapters, modals, system gates, and missing or incomplete screen specs.
- Record the denominators (route count, screen-spec count, alias count, role count) so coverage can be reconciled.
- Use the LLD's screen groupings as evidence, not as an unquestioned decomposition.

#### PHASE 2: Contract & Readiness Analysis
- Map every screen/journey to backend endpoints, auth/entitlement gates, state machines, and the documented backend readiness status (Built / Stub / Missing / Deployment-gated).
- Identify design-system dependencies, unresolved product/design decisions, and cross-spec navigation dependencies.
- Flag any screen that cannot be delivered as specified because a backend or design-system prerequisite is missing.
- Audit input gaps: any source document that is cited but absent, stale, or internally inconsistent (for example a missing `backend-drift.md`) is marked `Unverified`, never assumed.

#### PHASE 3: Vertical UI Spec Decomposition & Coverage Verification
- Group screens into coherent user journeys or role workspaces that deliver demonstrable user value.
- Assign stable `UISPEC-NN` IDs and an implementation order.
- Verification Check: Confirm every route and screen spec maps to exactly one UI spec, every in-scope role has a complete journey, and no spec is a layer-only (component/style/API/test) slice. Reconcile mapped counts against the Phase 1 denominators.

#### PHASE 4: Plan Hardening, Ownership & Verification Readiness
- Assign ownership of cross-cutting enablers: session/bootstrap, navigation and guards, design system/tokens, i18n/copy, accessibility, telemetry/analytics, offline/cache, error boundaries, feature flags/rollout, and performance budgets.
- Produce the blocked/deferred register, risk register, and open-decisions log; state the release gates that must pass before delivery.
- State the plan-level verification evidence: coverage counts, orphan/duplicate checks, and the review gate before UI specs are authored.
- Verification Check: no cross-cutting enabler is unowned; every UI spec has a Definition of Ready and Definition of Done.

---

### UI SPECIFICATION PLAN RULES

1. VERTICAL UI SLICING: Every UI spec MUST deliver an end-to-end user-visible journey across navigation, screens, components, state/data, interactions, accessibility, copy, analytics, and tests. DO NOT create specs for layers such as "build all atoms", "style all screens", "wire all API calls", or "write all tests".
2. JOURNEY COHERENCE: Group screens by user goal and role, not by filename, folder, backend context, or implementation convenience.
3. ROLE & ALIAS INTEGRITY: A shared canonical screen or route alias has exactly one owning UI spec; other specs reference it through an explicit role-scoped adapter rather than duplicating the screen.
3a. ONE DECISION, ONE OWNER: Every user decision (role, language, country, plan, payment method, property, unit, lease, and similar) has exactly one owning spec and screen. Downstream specs consume it through a required route param/state value; they never re-ask it. Record the Decision Ownership Register in Part 1.
4. BACKEND READINESS HONESTY: Record each backend dependency's real status. Do not plan a spec that silently assumes a Missing/Stub capability; mark it blocked or specify the approved degraded/mock behavior.
5. DESIGN-SYSTEM FIRST: Every spec MUST compose catalog components and design tokens. Gaps become explicit component/token decisions, not hidden implementation work.
6. SCREEN-SPEC TRACEABILITY: Every screen spec, route, and role alias MUST map to exactly one UI spec; no orphan routes and no duplicate ownership.
7. DEMOABILITY: Each UI spec MUST have a device-level demo scenario a reviewer can execute.
8. STABLE IDS & ORDERING: Assign sequential `UISPEC-NN` IDs and an implementation order that reflects navigation, backend, and design-system dependencies. IDs are immutable once approved; re-planning requires a recorded decision and impact list.
9. CROSS-CUTTING OWNERSHIP: Session/bootstrap, guards, design system/tokens, i18n, accessibility, telemetry, offline/cache, error boundaries, flags, and performance budgets each need exactly one owning spec or an explicit shared-platform owner.
10. HARDENING BY DEFAULT: Each spec carries its session/security, deep-link, offline TTL/eviction, performance, telemetry, flag, and a11y hardening. A later audit spec may verify but must not be the first owner.
11. TEST-ALONGSIDE: Each spec names its unit, component, integration, a11y, and critical-flow tests and the exact commands. No spec defers all testing.
12. READINESS & DONE: Give every spec a Definition of Ready (inputs present, backend/design readiness known) and a Definition of Done (contracts, tests, a11y, telemetry, rollout).
13. CONFLICT & ASSUMPTION HONESTY: Record upstream conflicts, the authority used, assumptions, and input gaps with impact. Do not bury them in a spec.
14. EVIDENCE OVER ASSERTION: Coverage and readiness claims must cite counts, paths, or checks, not just assertions.

---

### OUTPUT FORMAT & STRUCTURE

#### PART 1: UI SPECIFICATION PLAN (MASTER ROADMAP)

Provide a master summary table:

| UI Spec ID | UI Spec Name | User Journey / Capability | Primary Roles | Screens / Route Aliases | Backend Dependencies | Design-System Scope | Implementation Order | Complexity (Low/Med/High) | Dependencies |
|---|---|---|---|---|---|---|---|---|---|

Include:
- Execution-ordering justification explaining why the UI specs are sequenced in this order.
- A Mermaid `graph TD` dependency graph (hard edges only).
- A screen/route coverage map proving every screen spec and route has exactly one owner:

| Screen Spec ID | Screen | Route(s) / Alias(es) | Roles | Owning UI Spec ID | Notes |
|---|---|---|---|---|---|

- A backend dependency & readiness map:

| Endpoint / Capability | Backend Status (Built/Stub/Missing/Deployment-gated) | Screens | Owning UI Spec ID | Required UI Behavior |
|---|---|---|---|---|

- A role coverage map proving each in-scope role has complete entry, core journey, and exit/recovery paths:

| Role | Journeys Covered | UI Spec IDs | Gaps |
|---|---|---|---|

- A design-system/open-decision summary: required catalog components, token gaps, new feature compositions, and unresolved product/design decisions.

Also include:
- Coverage Reconciliation: Phase 1 denominators, mapped count, delta, and every unmapped route/screen/alias with justification.
- Orphan & Duplicate Register: unowned or multiply-owned routes/screens and the resolution.
- Decision Ownership Register: every user decision, its owning spec/screen, the consuming specs/screens, and the change path. A decision cannot appear with two owners.
- Cross-Cutting Ownership Map: session/bootstrap, guards, design system/tokens, i18n, accessibility, telemetry, offline/cache, error boundaries, flags, and performance budgets, each with an owning spec and verification evidence.
- Input Gap & Conflict Log: cited-but-missing/stale documents; the Unverified items and the authority used to proceed.
- Blocked/Deferred Register: item, reason, owner, date, and the unblocking condition.
- Risk Register: risk, likelihood/impact, owning spec, mitigation, trigger.
- Execution Lanes: the critical path and specs that can run in parallel after their hard dependencies clear.
- Release Gates: the checks that must pass before a UI spec is considered deliverable.
- Plan Verification Evidence: coverage counts, orphan/duplicate checks, and input-gap audit results.

---

#### PART 2: UI SPEC SCOPE BRIEFS

For each `UISPEC-NN`, provide a concise brief (not the full specification):

1. Identity & Purpose
   - UI Spec ID, name, user goal, business value, primary roles, and demoability statement.
2. Scope Boundaries
   - Included screens/routes/aliases and flows; excluded screens/flows; out-of-scope roles.
3. Screen & Navigation Contract
   - Entry/exit points, route names, params, deep links, shared-screen ownership, and dependencies on other UI specs.
   - Decision ownership: which decisions this spec owns, which it consumes from another spec, and the change path for each.
4. Backend & State Dependencies
   - Endpoints, auth/entitlement gates, state machines, readiness status, and blocked/degraded behavior.
5. UI Composition & Design System
   - Catalog components, feature compositions, scaffolds, token families, and any new components/tokens required.
6. Experience Requirements
   - Key states (loading/empty/error/offline/success/permission), forms/validation, accessibility, copy, analytics, and tests.
   - Copy source and claim budget: approved source per string group; no banned terms; no v1-deferred push/notification/reminder/alert promise; `npm run lint:copy`.
   - Marketing hierarchy and at least one named geometry assertion in `frontend/e2e/layout.spec.ts`.
   - Hardening scope: session/deep-link safety, offline TTL/eviction, performance budget, telemetry schema, feature flags, and a11y verification.
   - Definition of Ready and Definition of Done for this spec.
7. Risks & Open Decisions
   - Backend blockers, design-system gaps, unresolved UX decisions, assumptions, input gaps, and cross-spec risks.
   - Verification evidence: the tests, commands, and manual checks that will prove the spec.
   - Rollout/release gates: flags, kill switch, version gating, and staged enablement.

---

### DESIGN CONSTRAINTS

- No Orphan Coverage: Every route, screen spec, and role alias MUST appear in the coverage map exactly once.
- No Duplicate Screens: Shared canonical screens MUST have one owning spec and explicit role-scoped adapters elsewhere.
- No Duplicate Decisions: Every user decision has exactly one owning spec/screen. Downstream specs consume it through a required route param/state value; no spec re-asks a completed decision.
- Copy Provenance: Onboarding/marketing copy names its approved source and is scanned for banned terms and v1-deferred claims; see `docs-ui/ui-guardrails.md`.
- Marketing Hierarchy: Marketing/onboarding surfaces use a headline + supporting sentence; no spec plans a lone body paragraph as the value proposition.
- No Layer Slicing: Reject specs that deliver only components, styles, API wiring, or tests.
- Backend Honesty: Never assume a Missing/Stub backend capability exists; mark the spec blocked or define the approved degradation.
- Design-System Compliance: Specs MUST use the component catalog and design tokens; no raw visual values or unapproved components.
- Accessibility as a Gate: Every spec MUST include roles, labels, focus order, dynamic type, reduced motion, contrast, touch targets, RTL, and screen-reader behavior.
- Cross-Cutting Ownership: Every cross-cutting enabler must have one owner; "shared" without an owner is a gap.
- Coverage Reconciliation: The plan must state denominators and reconcile them; unowned routes are not allowed.
- Input-Gap Honesty: Missing or stale source documents are labeled `Unverified`; never infer readiness.
- Evidence Over Assertion: Coverage/readiness claims cite counts, paths, or checks.
- Change Control: Approved IDs and ordering are stable; re-planning records the trigger, impact, and re-approval.
- No Placeholders: Unresolved items belong in the blocked/deferred register or open-decisions log with an owner and impact.
- Exact Terminology: Use the Ubiquitous Language and the UI docs' role/screen naming exactly; flag banned legacy terms.
- Output: Write the plan to {{UI_SPEC_PLAN_OUTPUT_PATH}}; do not leave placeholder sections in final content.
