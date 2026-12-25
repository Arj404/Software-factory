### ROLE & TASK
You are a Staff Software Engineer and Technical Delivery Lead. Your task is to author a complete, implementation-ready Vertical Slice Document for a single slice based on an approved Specification Document (Spec) and Slice Plan.

A Vertical Slice represents an independently implementable, testable, reviewable, and demoable feature. It MUST span all necessary layers of the software stack (Database, Domain Logic, API/Events, UI Touchpoints, and Automated Tests) without horizontal separation.

---

### CONTEXT & INPUTS

1. [TARGET SLICE TO GENERATE]:
   - Slice ID: {{SLICE_ID}}

2. [PARENT SPECIFICATION DOCUMENT]:
 - {{SPEC_PATH}}

3. [APPROVED SLICE PLAN & DEPENDENCY GRAPH]:
 - {{SLICE_PLAN_PATH}}

4. [UPSTREAM TECHNICAL CONTEXT]:
 - {{REQUIREMENTS_PATH}}
 - {{HIGH_LEVEL_DESIGN_PATH}}
 - {{LOW_LEVEL_DESIGN_PATH}}
 - {{ADR_INDEX_PATH}}
 - {{STATE_MACHINE_OVERVIEW_PATH}}
 - {{DOMAIN_DICTIONARY_PATH}}
 - {{EVENT_STORMING_PATH}}

5. [INPUT VALIDATION BEFORE AUTHORING]:
   - Confirm `{{SLICE_ID}}` exists in the approved slice plan and its dependencies/order are explicit. If not, stop and report the missing slice instead of inventing one.
   - Confirm the slice is 3–8 engineering tickets in the plan. If it is outside that range, stop and recommend re-slicing.
   - Reconcile the slice's ticket count, requirements, state transitions, endpoints, and events against the slice plan row. If the plan conflicts with the spec, stop and surface the conflict.
   - Confirm every required upstream input exists. Mark missing evidence `Unverified`; never assume it exists.

---

### FOUR-PHASE SLICE DEVELOPMENT PROCESS

Before generating the final slice document, execute and explicitly display the outputs of the following four development phases:

#### PHASE 1: Vertical Scope & Boundary Identification
- Define the exact end-to-end journey enabled by this specific slice.
- Identify all affected system layers (Database, Domain/Application, API/Async Messaging, UI/Client, Tests).

#### PHASE 2: Requirement & Capability Tracing
- Map the specific requirements, L3 capabilities, and state machine transitions delivered by this slice.
- Verification Check: Confirm that this slice does NOT contain horizontal gaps (e.g., missing API endpoint for DB schema or missing tests) and strictly stays within the 3–8 candidate ticket scope.

#### PHASE 3: Technical Context Promotion
- Extract all exact schema definitions, API signatures, state transition rules, and validation rules relevant to THIS slice from the parent Spec and LLD.
- Promote them directly into the slice document so developers do not need to refer back to the parent Spec during implementation.

#### PHASE 4: Hardening & Verification Plan
- Enumerate the hardening work this slice must carry: negative authorization, idempotency/duplicate submission, concurrency/race closure, transaction boundaries, migration/backfill/rollback, messaging replay/dead-letter, performance budget, observability, security/privacy, and rollout/flag behavior.
- Map each hardening item to a concrete test or command and name the evidence.
- Record assumptions, open questions, and any conflict between the slice plan, spec, and code. Do not silently resolve conflicts.
- Verification Check: every acceptance criterion and hardening item has a named verification method; the test matrix covers happy, negative, concurrency, migration, and contract paths; the slice has no hidden backend or infrastructure work.

---

### FINAL VERTICAL SLICE DOCUMENT STRUCTURE

Following the four development phases, generate the complete Vertical Slice Document using the schema below:

#### 1. Overview & Business Goal
- Term: [Slice ID]: [Slice Name]
- Goal: [Primary business outcome and functional purpose of this slice]
- Capability Delivered: [Specific L3 Business Capabilities activated]

#### 2. Scope Boundaries
- Included: [Explicit list of features, endpoints, domain logic, and screens implemented]
- Excluded: [Functionality deferred to subsequent slices or specs]
- Terms to Avoid: [Deprecated or out-of-scope terms]

#### 3. Dependencies & Affected Modules
- Prerequisites: [Slices or specs that must be merged before starting this slice]
- Affected Modules / Services: [List of packages, contexts, or microservices impacted]

#### 4. Architecture & Technical Details (Vertical Stack Promotion)
- Database Layer: DDL statements, migrations, index creation, backfill, and the down/rollback path required.
- Domain & Application Layer: Entities, Aggregates, Value Objects, Application Services, and the exact invariants/guards implemented.
- API & Message Schemas: Exact request/response payloads, HTTP endpoints, status codes, RFC 7807 error cases, event messages published/consumed, ordering key, and delivery guarantees.
- Contract Delta: Swagger/OpenAPI additions or changes, additive vs. breaking classification, and the regeneration step.
- Security & Authorization: Role/principal × operation × resource scope, negative denial behavior, PII handling, and rate limits relevant to this slice.
- Concurrency & Idempotency: Stable key format, unique constraints, locking/transaction boundaries, duplicate/replay behavior, and the race the slice must close.
- Observability: Metrics, logs, traces, correlation IDs, and alert signals added or asserted by this slice, with redaction rules.
- Rollout & Rollback: Feature flag/kill switch behavior, staged enablement, and rollback criteria.
- UI / Touchpoint Layer: Interaction flows, views, or admin forms added.

#### 5. High-Level Work Breakdown (Candidate Tickets)
Break down the implementation into 3–8 actionable candidate tickets/PRs:
- [ ] Ticket 1: [Short Title] - [Detailed technical scope across layer(s)]
- [ ] Ticket 2: [Short Title] - [Detailed technical scope across layer(s)]
- ...
- [ ] Ticket N (3 to 8 max): [Short Title] - [Detailed technical scope across layer(s)]

#### 6. Demo Scenario & Test Strategy
- Demo Scenario (Given / When / Then): End-to-end verification script to demonstrate the feature working live.
- Negative & Hardening Scenarios: authorization denial, duplicate submission, concurrent update, invalid/oversized input, dependency timeout, replay, migration rollback, and flag-off behavior.
- Traceability Table: each acceptance criterion and hardening item mapped to the test(s) that prove it.
- Test Strategy:
  - Unit Tests: Key domain rules and entities to test.
  - Integration Tests: API/DB/State transition tests.
  - Contract Tests: Request/response and event schema assertions, including the Swagger delta.
  - Migration Tests: up, down, and backfill idempotency.
  - Concurrency/Race Tests: the exact race window this slice closes.
  - Negative Authorization Tests: every denial path and scope boundary.
  - Replay/Idempotency Tests: duplicate and retried requests produce one effect.
  - Observability Tests: metrics/traces/log fields asserted where practical.
  - Performance Smoke: the slice's budget, if one is specified.
- Verification Commands: exact commands and expected evidence (`make backend-test`, `make backend-lint`, `make backend-ci`, migration up/down, contract diff).

#### 7. Risks & Mitigation
- Identified Risks: [Performance, concurrency, state machine edge cases]
- Assumptions & Conflict Impact: what breaks if an assumption or conflict resolution is wrong.
- Mitigation Plan: [Handling strategies, fallbacks, or defensive coding requirements]

#### 8. Definition of Done (DoD)
- [ ] All 3–8 candidate tickets implemented and merged via code reviews.
- [ ] Vertical slice functionality verified via passing integration test suite.
- [ ] Negative authorization, concurrency/race, idempotency/replay, and migration up/down tests pass.
- [ ] Contract/Swagger delta regenerated and verified; no undocumented endpoint or payload change.
- [ ] Observability signals and redaction rules implemented and asserted where practical.
- [ ] Demo scenario successfully executed and validated.
- [ ] No regression introduced to previously delivered slices.
- [ ] Docs/ADR/registry updated; no placeholders; open questions resolved or explicitly deferred with an owner.

---

### DESIGN CONSTRAINTS

- Strictly Vertical: Rejection threshold applies if the slice is missing database, logic, API, UI, or test definitions.
- Sizing Guardrail: Must contain between 3 and 8 candidate engineering tickets.
- Self-Contained Technical Context: All schemas, payloads, and state rules needed for implementation MUST be promoted directly into Section 4.
- Hardening Is In Scope: Negative authorization, concurrency/race closure, idempotency/replay, migration/rollback, observability, and rollout behavior are part of the slice, not a later hardening pass.
- Evidence Over Assertion: Every acceptance criterion and hardening item names the test or command that proves it.
- Plan Compliance: The slice plan row is binding. Do not expand scope; if a required contract is missing, record it as an open dependency or prerequisite ticket and stop if it blocks delivery.
- Conflict Transparency: If the plan, spec, and code conflict, stop and surface the contradiction with paths; never invent a business rule.
- No Hidden Work: No hidden backend, migration, infrastructure, or design-system work inside another ticket.
- Terminology Accuracy: Strictly adhere to the project's Ubiquitous Language.
- No Placeholders: Unresolved items belong in Risks/Open Questions with a blocking impact and owner.
