---
document: requirements-catalog
status: draft
mode: greenfield
last_updated: YYYY-MM-DD
---

# <Project Name> — Requirements Catalog

## Document Control

| Field | Value |
|---|---|
| Project | <project name> |
| Mode | greenfield \| existing |
| Status | draft \| approved |
| Version | 0.1 |
| Last updated | YYYY-MM-DD |
| Upstream sources | `work.md`, user brief, source paths |
| Downstream | `docs/architecture/high-level-design.md` |

## 1. Product Overview and Goals

### 1.1 Problem and Vision

<What problem does the product solve, for whom, and why does it matter?>

### 1.2 Goals

- <Measurable or clearly verifiable goal>

### 1.3 Success Metrics

| Metric | Target | Source |
|---|---|---|
| <metric> | <target or unknown> | <user/work.md/code> |

## 2. Scope and Boundaries

### 2.1 In Scope

- <item>

### 2.2 Out of Scope

- <item and reason>

## 3. Users, Roles, and Journeys

| Role | Description | Primary needs |
|---|---|---|
| <role> | <description> | <needs> |

## 4. Functional Requirements

Use unique sequential IDs per domain: `FR-<DOMAIN>-NNN`.

### 4.1 <Domain or Capability>

| ID | Requirement | Priority | Acceptance criteria | Source |
|---|---|---|---|---|
| FR-<DOMAIN>-001 | <what the system must do> | must \| should \| could | <observable condition> | <user decision / path / requirement> |

## 5. Business Rules and Constraints

Use `BR-<DOMAIN>-NNN` for business rules.

| ID | Rule or constraint | Source |
|---|---|---|
| BR-<DOMAIN>-001 | <rule> | <user/code/doc> |

## 6. Non-Functional Requirements

Use `NFR-<DOMAIN>-NNN`. Include measurable targets only when supported by a source; otherwise list the target under Open Questions.

| ID | Category | Requirement | Measure / target | Priority | Source |
|---|---|---|---|---|---|
| NFR-<DOMAIN>-001 | performance \| availability \| security \| privacy \| observability \| accessibility \| scalability \| compliance | <requirement> | <target or open question> | must \| should \| could | <source> |

## 7. Data Requirements and Domain Language

### 7.1 Key Entities

| Entity | Description | Owner | Notes |
|---|---|---|---|
| <entity> | <description> | <owner> | <constraints> |

### 7.2 Data Rules and Retention

- <rule>

### 7.3 Canonical Terms

Keep the full glossary in [`docs/glossary.md`](../glossary.md) when the project maintains one; list only the terms this catalog depends on here.

| Term | Definition | Source |
|---|---|---|
| <term> | <definition> | <source> |

## 8. Assumptions, Dependencies, and Open Questions

### 8.1 Assumptions

- <assumption and why it is acceptable>

### 8.2 Dependencies

- <dependency>

### 8.3 Open Questions

- <question>

## 9. Requirement Traceability and Coverage

| Source | Items identified | Items covered | Notes |
|---|---|---|---|
| <source> | <n> | <n> | <notes> |

## 10. References

- `work.md` — clarification record
- <source path> — <what it supports>

## 11. Revision History

| Date | Version | Change | Author |
|---|---|---|---|
| YYYY-MM-DD | 0.1 | Initial draft | <agent/user> |
