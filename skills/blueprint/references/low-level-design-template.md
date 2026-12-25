---
document: low-level-design
status: draft
mode: greenfield
last_updated: YYYY-MM-DD
---

# <Project Name> — Low-Level Design (LLD)

## Document Control

| Field | Value |
|---|---|
| Project | <project name> |
| Mode | greenfield \| existing |
| Status | draft \| approved |
| Version | 0.1 |
| Last updated | YYYY-MM-DD |
| Upstream | `docs/requirements/requirements-catalog.md`, `docs/architecture/high-level-design.md`, `work.md` |
| Implementation handoff | `artifact/<spec_id>/plan.md` |

## Sources and Authority

- [`Requirements Catalog`](../requirements/requirements-catalog.md)
- [`High-Level Design`](./high-level-design.md)
- `work.md` — clarification record
- `docs/glossary.md` and `docs/adr/` — domain language and accepted decisions, when present

Requirements take precedence over this decomposition. Unresolved decisions remain explicit open questions rather than implicit assumptions.

## 1. Architecture and Module Decomposition

### 1.1 Modules, Classes, and Interfaces

| Module / class / interface | Responsibility | Owns | Public interface |
|---|---|---|---|
| <name> | <responsibility> | <data/behavior> | <signatures/schemas> |

### 1.2 Dependency Rules

- <allowed dependency direction and boundary rules>

### 1.3 Key Flows

<Sequence or flow descriptions for the most important user/system journeys.>

## 2. Data Model and Storage

### 2.1 Entities and Schema

<ERD or table definitions including keys, constraints, indexes, and ownership.>

### 2.2 Migrations and Retention

- <migration strategy, backfill, rollback, retention>

## 3. API and Message Contracts

### 3.1 Endpoints and Events

| Interface | Method / event | Request / payload | Response / consumer | Errors |
|---|---|---|---|---|
| <path or topic> | <GET/POST/... or event> | <schema> | <schema> | <codes/details> |

### 3.2 Shared Types and Validation

- <DTOs, schemas, validation, versioning>

## 4. Business Logic and Algorithms

### 4.1 State Machines and Lifecycles

<States, transitions, guards, and invalid transitions.>

### 4.2 Rules and Algorithms

- <rule/algorithm with inputs, outputs, edge cases, and requirement reference>

## 5. Concurrency, Transactions, and Error Handling

### 5.1 Transaction Boundaries

- <transaction and consistency rule>

### 5.2 Concurrency and Idempotency

- <locking, conflict handling, idempotency key rule>

### 5.3 Error Taxonomy

| Condition | Error / status | Detail or behavior | Requirement |
|---|---|---|---|
| <condition> | <code/status> | <behavior> | <ID> |

## 6. Security and Authorization

- <authorization boundary, roles/scopes, input validation, secrets, data protection>

## 7. Observability and Operational Details

- <logs, metrics, traces, health checks, configuration, runbooks>

## 8. Testing and Verification

| Requirement / risk | Test level | Verification |
|---|---|---|
| <ID or risk> | unit \| integration \| contract \| e2e | <test or command> |

## 9. Requirement Traceability

| Requirement ID(s) | Component / contract / algorithm | Verification |
|---|---|---|
| <FR-..., BR-..., NFR-...> | <section or symbol> | <test/review> |

## 10. Assumptions, Risks, and Open Questions

### 10.1 Assumptions

- <assumption>

### 10.2 Risks

- <risk and mitigation>

### 10.3 Open Questions

- <question>

## Revision History

| Date | Version | Change | Author |
|---|---|---|---|
| YYYY-MM-DD | 0.1 | Initial draft | <agent/user> |
