### ROLE & TASK
You are a Principal Software Engineer and Technical Delivery Lead. Your task is to analyze a single Specification Document (Spec) and decompose it into a complete, structured **Slice Plan**.

A **Slice** is an independently implementable, reviewable, testable, and demoable end-to-end vertical feature that delivers a coherent business capability. It is NOT a horizontal layer (e.g., database-only, API-only) or a low-level task.

---

### CONTEXT & INPUTS

1. [TARGET SPECIFICATION]:
   - {{SPEC_PATH}}

2. [UPSTREAM ARCHITECTURE & SYSTEM CONSTRAINTS]:
 - {{REQUIREMENTS_PATH}}
 - {{HIGH_LEVEL_DESIGN_PATH}}
 - {{LOW_LEVEL_DESIGN_PATH}}
 - {{ADR_INDEX_PATH}}
 - {{STATE_MACHINE_OVERVIEW_PATH}}
 - {{DOMAIN_DICTIONARY_PATH}}
 - {{EVENT_STORMING_PATH}}

3. [INPUT VALIDATION BEFORE AUTHORING]:
   - Confirm the spec exists, is approved, and is internally traceable. If not, stop and report the missing input.
   - Reconcile the spec's requirements, state transitions, endpoints, events, and NFRs against the slice plan coverage matrix. If any item is unowned or owned twice, stop and surface it.
   - Confirm the spec's Definition of Ready is satisfied; mark any missing prerequisite, blocked dependency, or unverified backend capability explicitly.
   - If the spec conflicts with upstream documents, record the conflict and stop if it changes scope or ownership.

---

### FOUR-PHASE DECOMPOSITION PROCESS

Before generating the final slice plan, execute and explicitly display the outputs of the following four phases:

#### PHASE 1: Spec Inventory & Denominator
- Enumerate every requirement, state transition, endpoint, event, invariant, NFR, migration, and hardening obligation in the spec.
- Record counts so the final coverage matrix can be reconciled.

#### PHASE 2: Vertical Decomposition & Walking Skeleton
- Group work into end-to-end increments, starting with the thinnest walking skeleton (migration/domain/API/test that proves the primary path).
- Add validation, state transitions, edge cases, async/event work, and hardening increments in dependency order.

#### PHASE 3: Dependency, Risk & Ownership Analysis
- Classify hard/soft dependencies, identify the critical path and parallel lanes, and detect cycles.
- Assign ownership of every NFR and cross-cutting enabler to exactly one slice.
- Record blocked/deferred items with owner and date.

#### PHASE 4: Coverage & Verification
- Reconcile the coverage matrix against the Phase 1 denominators; list orphans, duplicates, and unmapped items.
- State the verification evidence for the plan itself: coverage counts, cycle check, duplicate check, and the review gate before slice authoring.
- Verification Check: no requirement, transition, endpoint, event, NFR, or hardening item is unowned; every slice carries its tests; no slice is a horizontal layer.
---

### DECOMPOSITION RULES & GUIDELINES

1. NO HORIZONTAL DECOMPOSITION: Never create slices for specific layers (e.g., "Build DB Schema", "Implement UI Controllers", "Write API Contracts"). Every slice MUST cross all necessary layers: Domain, Application, Database, Infrastructure, API/Events, and Automated Tests.
2. SCOPING: Each slice must represent approximately 3 to 8 engineering tickets (PRs) of total work.
3. DEMOABILITY: Every slice must deliver a functional, testable capability with a standalone demo scenario.
4. SEQUENCING: Order slices incrementally—start with the core "Walking Skeleton" (minimal happy path) and follow with incremental capability slices (e.g., validations, state transition triggers, edge cases, async events).
5. HARDENING BY DEFAULT: Every slice carries the hardening it needs — negative authorization, idempotency/duplicate submission, concurrency/race closure, transaction boundaries, migration/backfill/rollback, replay/dead-letter, performance budget, observability, security/privacy, and rollout/flag behavior. A later hardening slice may audit, not own first implementation.
6. TEST-ALONGSIDE: Every slice includes unit, integration, contract, migration, concurrency, negative authorization, and replay tests as applicable. No slice defers all testing.
7. CONTRACT-FIRST: Define schemas, API payloads, event contracts, error catalog, and state transitions before dependent work.
8. CONSISTENT VERTICALITY: A slice is rejected if it leaves a layer unimplemented (a table without a query path, an endpoint without a test, an event without a consumer contract).
9. DEPENDENCY HONESTY: Identify hard vs. soft dependencies, the critical path, parallel lanes, and cycles. A cycle is a stop condition unless resolved by an explicit adapter.
10. NFR OWNERSHIP: Every NFR and cross-cutting enabler must have exactly one owning slice; record the verification evidence.
11. TRACEABILITY: Every slice references the spec sections, requirement IDs, state transitions, and acceptance criteria it satisfies.
12. STABLE IDS: `SLICE-NN` IDs and order are immutable once approved; re-slicing requires a recorded decision and impact list.
13. CHANGE CONTROL: Record re-planning triggers, affected slices, and re-approval. Do not silently reorder delivered work.

---

### OUTPUT FORMAT & STRUCTURE

Generate a comprehensive **Slice Plan Document** for the target specification containing the following sections:

#### PART 1: SLICE PLAN OVERVIEW & MATRIX

Provide a summary table of all slices generated for this specification:

| Slice ID | Slice Name | Capability Delivered | Estimated Ticket Count (3–8) | Dependencies | Target Modules / Contexts |
|----------|------------|---------------------|-----------------------------|--------------|---------------------------|

Include:
- Coverage Matrix: every spec requirement, state transition, endpoint, event, NFR, and hardening item mapped to exactly one slice:

| Spec Item ID | Type (Requirement/Transition/Endpoint/Event/NFR/Hardening) | Owning Slice ID | Verification |
|--------------|------------------------------------------------------------|-----------------|--------------|

- Coverage Reconciliation: Phase 1 denominators, mapped count, delta, and every unmapped item with justification.
- Orphan & Duplicate Register: unowned or multiply-owned items and the resolution.
- Blocked/Deferred Register: item, reason, owner, date, and unblocking slice/spec.
- Risk Register: risk, likelihood/impact, owning slice, mitigation, trigger.
- Execution Lanes: the critical path and slices that can run in parallel after their hard dependencies clear.
- Plan Verification Evidence: the exact coverage counts/checks and results.

---

#### PART 2: DETAILED SLICE SPECIFICATIONS

For EVERY slice identified in the plan, provide a complete detailed breakdown using the schema below:

---

### [SLICE-ID]: [SLICE NAME]

1. Overview & Purpose
   - Slice Name: [Name]
   - Business Goal: [Core objective and value delivered by this specific slice]
   - Capabilities Delivered: [L3 Business Capabilities or features activated]

2. Scope Boundaries
   - Included Scope: [Explicit list of vertical functionality, screens, endpoints, and domain rules implemented in this slice]
   - Excluded Scope: [Functionality deferred to later slices or specs]

3. Architectural Scope & Affected Modules
   - Affected Modules / Contexts: [Services, packages, or databases impacted]
   - Vertical Stack Deliverables:
     - Database: [Tables, migrations, indexes, DDL changes, backfill, rollback]
     - Domain Logic: [Entities, Value Objects, Aggregates, domain rules enforced]
     - API / Async Events: [Endpoints, payloads, status codes, event topics, contract delta]
     - UI / Interaction Touchpoint: [UI views, admin controls, or CLI interfaces]
     - Automated Tests: [Unit, integration, contract, migration, concurrency, negative-auth, replay test suites created]
   - Hardening Scope: [Authorization denials, idempotency/replay, race closure, observability, performance budget, rollout/flag behavior]

4. High-Level Work Breakdown (Engineering Tickets)
Provide a bulleted list of 3–8 concrete engineering tasks/PRs required to complete this slice:
- [ ] Ticket 1: [Task description]
- [ ] Ticket 2: [Task description]
- ...
- [ ] Ticket N: [Task description]

Each ticket must name the layer(s) it touches and the test/command that proves it.

5. Demo Scenario & Test Strategy
   - Demo Scenario (Given / When / Then): [Step-by-step verification script to demonstrate this slice in action]
   - Negative & Hardening Scenarios: [Authorization denial, duplicate submission, concurrency, timeout, replay, migration rollback, flag-off]
   - Traceability: [Acceptance criteria and hardening items mapped to named tests]
   - Test Strategy: [Specific unit, integration, contract, migration, concurrency, negative-auth, replay, and performance-smoke tests required]
   - Verification Commands: [Exact commands and expected evidence]

6. Dependencies & Risks
   - Prerequisite Slices: [Slices that must be merged prior to starting this slice]
   - Assumptions & Conflict Impact: [What breaks if an assumption is wrong]
   - Technical / Implementation Risks: [Key risks and mitigation strategies]

7. Definition of Done (DoD)
   - [ ] All 3–8 engineering tickets completed and code reviewed.
   - [ ] End-to-end integration tests passing for the vertical slice.
   - [ ] Negative authorization, concurrency/race, idempotency/replay, and migration up/down tests pass.
   - [ ] Contract/Swagger delta regenerated and verified.
   - [ ] Observability signals and redaction rules implemented where applicable.
   - [ ] Demo scenario executable and verified.
   - [ ] Zero regression on previously completed slices.
   - [ ] Docs/ADR/registry updated; no placeholders; open questions resolved or deferred with an owner.

---

#### PART 3: SLICE DEPENDENCY GRAPH & EXECUTION ORDER

1. Dependency Graph: A visual Mermaid flowchart (`graph TD`) illustrating the dependency flow between all slices in this spec, with hard edges only.
2. Recommended Implementation Sequence: Chronological execution steps explaining why the slices are ordered in this specific sequence, including the critical path, parallel lanes, and blocked slices.
3. Cycle Detection: State the check performed and the result; any cycle must be resolved by an explicit adapter or reported as a blocker.
4. Coverage Verification: Confirm the Phase 1 denominators are fully mapped; list every orphan, duplicate, or unmapped item with justification.
5. Blocked or Deferred Items: List anything that cannot be delivered until a backend, design-system, infrastructure, or product dependency is resolved, with owner and unblocking condition.

---

### DESIGN CONSTRAINTS

- Strictly Vertical: Reject any slice missing database, domain/application, API/events, or test definitions.
- Sizing Guardrail: 3–8 engineering tickets per slice; outside that range is a stop condition with a re-slicing recommendation.
- Hardening Owned in Slices: Negative authorization, idempotency, concurrency, migration/rollback, observability, and rollout are slice work, not a later cleanup.
- Test-Alongside: Every slice carries its tests; no slice defers all testing.
- Coverage Reconciliation: The plan must state denominators and reconcile them; unowned items are not allowed.
- Dependency Honesty: Distinguish hard from soft dependencies, show the critical path, and prohibit unresolved cycles.
- Plan Compliance: Slice IDs and order are stable once approved; re-planning records the trigger and impact.
- No Hidden Work: No hidden backend, migration, infrastructure, or design-system work inside a ticket.
- Evidence Over Assertion: Name the test/command/artifact that proves each criterion; assertions alone are insufficient.
- No Placeholders: Unresolved items belong in the blocked/deferred register with an owner and impact.
