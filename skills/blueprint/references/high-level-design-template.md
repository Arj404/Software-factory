---
document: high-level-design
status: draft
mode: greenfield
last_updated: YYYY-MM-DD
---

# <Project Name> — High-Level Design (HLD)

## Document Control

| Field | Value |
|---|---|
| Project | <project name> |
| Mode | greenfield \| existing |
| Status | draft \| approved |
| Version | 0.1 |
| Last updated | YYYY-MM-DD |
| Upstream | `docs/requirements/requirements-catalog.md`, `work.md` |
| Downstream | `docs/architecture/low-level-design.md` |

## Sources and Basis

- [`Requirements Catalog`](../requirements/requirements-catalog.md) — canonical requirements
- `work.md` — clarification record
- `docs/glossary.md` and `docs/adr/` — domain language and accepted decisions, when present
- <source path> — <what it supports>

## 1. Executive Summary and Architecture Goals

### 1.1 Architecture Vision

<Short description of the target system and why this architecture fits the requirements.>

### 1.2 Architectural Drivers and Quality Attributes

| Driver | Requirement / quality goal | How the architecture addresses it |
|---|---|---|
| <driver> | <requirement/NFR ID> | <approach> |

### 1.3 Architecture Principles

- <principle>

## 2. System Context and Boundaries

### 2.1 System Context

<Context diagram, e.g. Mermaid, showing actors, the system, and external systems.>

### 2.2 Actors and External Systems

| Actor / system | Role or responsibility | Interaction |
|---|---|---|
| <name> | <role> | <API/event/user journey> |

### 2.3 Scope and Boundaries

<What is inside the system boundary and what is outside. Reference requirement scope.>

## 3. Component Architecture

### 3.1 Components and Responsibilities

| Component / module | Responsibility | Owns | Depends on |
|---|---|---|---|
| <name> | <responsibility> | <data/capabilities> | <components> |

### 3.2 Component Interactions

<Describe synchronous/asynchronous interactions and ownership rules. Include a Mermaid diagram when useful.>

### 3.3 Data Ownership and Isolation

<Which components own which data and how components access each other.>

## 4. Data Architecture and Storage Strategy

### 4.1 Data Stores

| Store | Technology | Purpose | Owner |
|---|---|---|---|
| <store> | <technology> | <purpose> | <component> |

### 4.2 Data Flows and Consistency

<Describe source of truth, read/write paths, caching, events, consistency rules, and retention.>

## 5. Interface and Integration Specifications

### 5.1 External Interfaces

| Interface | Style | Consumers / providers | Contract owner |
|---|---|---|---|
| <interface> | REST/event/UI/... | <parties> | <owner> |

### 5.2 Integration Rules

- <authentication, versioning, error, retry, idempotency, rate-limit, or webhook rule>

## 6. Cross-Cutting Concerns

### 6.1 Security and Privacy

- <authentication, authorization, secrets, data protection>

### 6.2 Observability

- <logging, metrics, tracing, alerting>

### 6.3 Error Handling and Reliability

- <error taxonomy, retries, timeouts, degradation, recovery>

### 6.4 Configuration and Environment

- <configuration rules>

### 6.5 Accessibility and Other Quality Concerns

- <item, or state not applicable>

## 7. Infrastructure, Deployment, and Operations

### 7.1 Environments and Deployment

<Runtime, hosting, environments, deployment topology, CI/CD.>

### 7.2 Operations

<Backups, monitoring, migrations, runbooks, support.>

## 8. Trade-offs, Alternatives, and Decisions

| Decision | Alternatives considered | Rationale | ADR / source |
|---|---|---|---|
| <decision> | <alternatives> | <why> | <link or work.md entry> |

## 9. Requirements Traceability and Coverage

| Requirement ID(s) | Component(s) / decision | Status |
|---|---|---|
| <FR-..., NFR-...> | <component or section> | <covered / open> |

## 10. Risks, Assumptions, and Open Questions

### 10.1 Risks

| Risk | Impact | Mitigation |
|---|---|---|
| <risk> | <impact> | <mitigation> |

### 10.2 Assumptions

- <assumption>

### 10.3 Open Questions

- <question>

## Appendix A. Diagrams and Glossary

- <diagram path or Mermaid block>
- <glossary reference>

## Revision History

| Date | Version | Change | Author |
|---|---|---|---|
| YYYY-MM-DD | 0.1 | Initial draft | <agent/user> |
