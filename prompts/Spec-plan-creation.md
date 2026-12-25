### ROLE & TASK
You are a Principal Systems Architect and Technical Program Manager. Your task is to analyze the complete project documentation set (Requirements Catalog, HLD, LLD, State Machines, ADRs, Business Capability Catalog, and Ubiquitous Language) and construct a complete Specification Implementation Plan, followed by detailed Specification Documents for each identified spec.

---

### CONTEXT & INPUTS

1. [PRODUCT REQUIREMENTS & CAPABILITIES]:
   - Requirements Catalog: {{REQUIREMENTS_PATH}} (e.g., `docs/requirements/requirements-catalog.md`)
   - Business Capability Catalog: {{BUSINESS_CAPABILITY_CATALOG_PATH}} (e.g., L3 capabilities in `docs/requirements/requirements-catalog.md`)

2. [SYSTEM ARCHITECTURE, STATE MACHINES & DECISIONS]:
   - High-Level Design (HLD): {{HIGH_LEVEL_DESIGN_PATH}}
   - Low-Level Design (LLD): {{LOW_LEVEL_DESIGN_PATH}}
   - State Machine Specifications: {{STATE_MACHINE_OVERVIEW_PATH}} (e.g., `docs/state-machines/01-overview.md`)
   - Architecture Decision Records (ADRs): {{ADR_INDEX_PATH}} (e.g., `docs/adr/README.md`)
   - Event Storming Map: {{EVENT_STORMING_PATH}} (e.g., `docs/event-storming.md`)
   - Ubiquitous Language / Domain Dictionary: {{DOMAIN_DICTIONARY_PATH}} (e.g., `docs/glossary.md`)

3. [OUTPUT DESTINATIONS]:
   - Master Specification Plan: {{SPEC_PLAN_OUTPUT_PATH}} (e.g., `docs/specs/Spec-plan.md`)
   - Individual Specification Documents: {{SPEC_DOCUMENTS_OUTPUT_DIR}} (e.g., `docs/specs/`)

---

### FOUR-PHASE PLANNING PROCESS

Before generating the final plan, execute and explicitly display the outputs of the following four planning phases:

#### PHASE 1: Capability & Requirement Inventory
- Enumerate all functional rules, NFRs, L3 business capabilities, invariants, and state machine lifecycles.
- Record the denominator per source (count of rules, NFRs, capabilities, state machines, events, endpoints) so coverage can be reconciled later.
- Identify bounded contexts, ownership boundaries, cross-context dependencies, and cross-cutting enablers (identity/session, configuration, migrations, observability, CI, platform shared kernel).

#### PHASE 2: Dependency & Sequencing Analysis
- Classify dependencies as hard (must be delivered first) or soft (adapter/mock acceptable).
- Produce the implementation order and critical path; flag cycles or unresolved dependencies.
- Identify which spec owns each NFR and each cross-cutting enabler so they cannot fall between specs.

#### PHASE 3: Vertical Specification Decomposition & Coverage Verification
- Group capabilities into end-to-end vertical specs spanning Database, Domain, Application, API/Events, UI touchpoints, and Tests.
- Verification Check: Confirm every requirement, capability, and state machine lifecycle maps to exactly one spec, with no gaps or duplicate ownership. Reconcile the mapped counts against the Phase 1 denominators and list every unmapped item with justification.

#### PHASE 4: Plan Hardening, Risk & Verification Readiness
- For every spec, assign ownership of authorization, idempotency/concurrency, data migration/rollback, messaging guarantees, performance/capacity, observability, security/privacy, compatibility, and rollout.
- Produce a risk register, a blocked/deferred register (with owner and date), and an open-decisions log.
- State the plan-level verification evidence: coverage counts, cycle/duplicate checks, and the review gate that must pass before specs are authored.
- Verification Check: no NFR, cross-cutting enabler, or upstream conflict is unowned; every spec has a Definition of Ready and a Definition of Done.

---

### SPECIFICATION PLAN GENERATION RULES

1. VERTICAL SLICING: Every specification must be a fully functional, end-to-end slice (Database + Domain Model + Service Logic + API/Events + User Interface). DO NOT slice by technical tier.
2. BUSINESS VALUE & DEMOABILITY: Each spec must deliver a complete, testable, and demoable business capability.
3. DEPENDENCY MINIMIZATION: Order specs to minimize hard blocking dependencies. Core identity, setup, or foundational domain rules must precede dependent flows.
4. TRACEABILITY: Every requirement, L3 capability, and state machine lifecycle must map to exactly one spec; no orphan requirements and no duplicate ownership.
5. STABLE IDS & ORDERING: Assign sequential `SPEC-NN` IDs and a `Phase X · Sequence Y` implementation order that reflects the dependency graph. IDs are immutable once approved; changes require a recorded re-planning decision.
6. NFR OWNERSHIP: Every NFR and cross-cutting enabler (authorization, idempotency, concurrency, observability, rate limits, migrations, configuration, CI) must have exactly one owning spec or be explicitly marked inherited from a platform spec.
7. HARDENING BY DEFAULT: Each spec's scope must include the hardening work it needs — negative authorization, concurrency/race closure, migration/rollback, replay/dead-letter, performance budgets, and telemetry. A later "hardening spec" may audit, but cannot be the first place hardening is owned.
8. TEST-ALONGSIDE: Each spec's success criteria must name the unit, integration, contract, migration, concurrency, and negative tests that prove it. No spec defers all testing to a later spec.
9. CONFLICT & ASSUMPTION HONESTY: Record upstream conflicts, the authority used to resolve them, and assumptions with their impact. Do not bury a conflict inside a spec.
10. READINESS & DONE: Give every spec a Definition of Ready (inputs present, dependencies cleared, backend readiness known) and a Definition of Done (contracts, tests, migrations, Swagger, docs, rollout).

---

### OUTPUT FORMAT & STRUCTURE

#### PART 1: SPECIFICATION IMPLEMENTATION PLAN (MASTER ROADMAP)

Provide a master summary table of all planned specifications:

| Spec ID | Spec Name | Core Business Goal | Target Bounded Contexts | Implementation Order | Complexity (Low/Med/High) | Dependencies |
|---------|-----------|--------------------|--------------------------|---------------------|---------------------------|--------------|

Include:
- Execution-ordering justification explaining why the specs are sequenced in this order.
- A Mermaid `graph TD` dependency graph (hard edges only).
- A coverage map linking requirements, capabilities, and state machines to their owning spec:

| Requirement / Capability / State Machine ID | Source Document | Owning Spec ID | Notes |
|----------------------------------------------|-----------------|----------------|-------|

Also include:
- Coverage Reconciliation: the Phase 1 denominators per source, the mapped count, the delta, and every unmapped item with its justification.
- Orphan & Duplicate Register: requirements with no owner or with more than one owner, and the resolution.
- NFR & Cross-Cutting Ownership Map: NFR/enabler, owning spec, verification evidence.
- Blocked/Deferred Register: item, reason, owner, date, and the spec it unblocks.
- Risk Register: risk, likelihood/impact, owning spec, mitigation, trigger.
- Open Decisions Log: decision needed, options, recommendation, owner, blocking specs.
- Execution Lanes: which specs can proceed in parallel after their hard dependencies clear, and the critical path.
- Plan Verification Evidence: the exact counts/checks performed (denominator reconciliation, cycle detection, duplicate detection) and their results.

---

#### PART 2: INDIVIDUAL SPECIFICATION DOCUMENTS

Generate a dedicated, detailed specification section for EVERY Spec identified in the plan using the following schema:

---

### [SPEC-ID]: [SPEC NAME]

1. Overview
   - Term: [Spec Name]
   - Goal: [Primary business outcome and value proposition]
   - Description: [Detailed end-to-end summary of functionality]

2. Covered Requirements & Capabilities
   - Traceability Matrix mapping Requirements Catalog requirements, L3 Business Capabilities, and State Machine Lifecycles to this spec.
   - NFR / Cross-Cutting Ownership: the authorization, idempotency, concurrency, migration, observability, performance, security, compatibility, and rollout obligations this spec owns.
   - Terms to Avoid: [Deprecated terms, out-of-scope technical shortcuts]

3. Architectural Scope (Vertical Slice)
   - Domain & Business Logic: Aggregates, Entities, and Value Objects implemented.
   - Persistence & Schema: Tables, DDL changes, indexes, backfill, and rollback path affected.
   - API Contracts & Events: Endpoints created/consumed, event messages published/subscribed, contract delta, and compatibility impact.
   - Interface / Experience: Key user touchpoints or admin actions enabled.
   - Hardening Scope: negative authorization, concurrency/race closure, idempotency/replay, migration/rollback, performance budget, and telemetry work included in this spec.

4. Dependencies & Implementation Strategy
   - Hard Dependencies: [Specs that MUST be completed prior]
   - Soft Dependencies: [Integrations or mocks used if other specs are incomplete]
   - Implementation Order: Phase X, Sequence Y
   - Technical Complexity: [Low / Medium / High] with brief rationale
   - Definition of Ready: inputs present, dependencies cleared, and backend/design readiness known before authoring begins.

5. Risk & Mitigation
   - Identified Risks: [Performance bottlenecks, complex state transitions, external system failures]
   - Assumption / Conflict Impact: what breaks if an assumption or conflict resolution is wrong.
   - Mitigation Strategy: [Architectural pattern, fallback, or retry mechanism]

6. Success Criteria & Verification
   - Demoable Acceptance Criteria: Given / When / Then scenarios.
   - Negative & Hardening Scenarios: authorization denials, duplicates, concurrency, partial failure, replay, and rollback.
   - Test Matrix: unit, integration, contract, migration, concurrency, negative authorization, replay, performance smoke, and observability tests, each mapped to the requirement it proves.
   - Verification Commands: exact commands and expected evidence.
   - Definition of Done (DoD): automated tests, API contract tests, migration up/down, Swagger regeneration, state transition verifications, docs/ADR/registry updates, and no placeholders.

---

### DESIGN CONSTRAINTS

- Completeness: Ensure 100% of the requirements, state machines, and business capabilities are covered across the total set of specifications.
- No Technical Slicing: Reject any specification proposal that only implements a single layer (e.g., "Build Database Tables").
- Exact Terminology: Use exact terms from the Ubiquitous Language throughout all spec definitions; flag deprecated, ambiguous, or banned terms.
- Traceability Integrity: The coverage map MUST account for every requirement, capability, and lifecycle exactly once.
- Coverage Reconciliation: The plan MUST state the per-source denominator, the mapped count, and every unmapped item; a plan without reconciled counts is incomplete.
- Hardening Ownership: No NFR or cross-cutting enabler may be unowned or implicitly deferred; every spec carries the hardening it needs.
- Evidence Over Assertion: Verification claims must name tests, commands, or artifacts, not just assert coverage.
- Change Control: Approved IDs and ordering are stable; any re-plan records the trigger, affected specs, and re-approval.
- No Placeholders: Unresolved items belong in the Open Decisions Log with an owner and blocking impact.
- Dependency Honesty: Distinguish hard from soft dependencies, identify the critical path, and prohibit dependency cycles.
- Spec Document Consistency: Each individual spec MUST follow the same section schema as the `Spec-creation.md` template so it can be promoted without restructuring.
- Output: Write the master plan to {{SPEC_PLAN_OUTPUT_PATH}} and each individual spec to {{SPEC_DOCUMENTS_OUTPUT_DIR}}/Spec-<NN>.md; do not leave placeholder sections in final content.
