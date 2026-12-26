---
name: deprecation-and-migration
description: Manage deprecation and migration of old systems, APIs, features, and database schemas using expand/contract, incremental consumer migration, and zombie-code cleanup. Use when sunsetting a feature or version, replacing an implementation, or planning a schema change. Not for routine bug fixes or additive changes that remove nothing.
---

# Deprecation and Migration

Code is a liability before it is an asset: every line needs tests, docs, patches, dependency updates, and mental overhead. Deprecation removes what no longer earns its keep; migration moves consumers safely from the old behavior to the new one.

Announce at the start: "I'm using the deprecation-and-migration skill to plan this deprecation."

## When to Use

- Replacing an old system, API, version, or library with a new one
- Sunsetting a feature that is no longer needed
- Consolidating duplicate implementations
- Removing dead or zombie code that consumers still depend on
- Planning the lifecycle of a new system (deprecation planning starts at design time)
- Changing or removing a database column or table in production

**Not for:**

- Routine bug fixes or additive changes that remove nothing.
- Greenfield API design. Follow `instructions/api-versioning.instructions.md`.
- A normal release checklist. Use `skills/shipping-and-launch/SKILL.md`.

## Rules That Come From Project Instructions

Do not restate these in plans; link to them:

- `instructions/api-versioning.instructions.md` — URI versioning (`/api/v1/`, `/api/v2/`), breaking versus non-breaking changes, deprecation notice periods, `Deprecation`/`Sunset`/`Link` headers, `410 Gone` sunset response, OpenAPI `deprecated: true`, and per-version specs under `docs/api/`.
- `instructions/coding.sql.instructions.md` — reversible versioned migrations and rollback strategy.
- `instructions/architecture.instructions.md` — versioned migrations and schema management.
- `instructions/documentation.instructions.md` — ADRs and changelog entries for significant removals.

For versioned APIs, this skill covers the workflow around the lifecycle; the instructions own the exact contract.

## 1. The Deprecation Decision

Answer these before deprecating anything:

1. Does the system still provide unique value? If yes, maintain it.
2. How many consumers depend on it? Quantify the migration scope from metrics, logs, and dependency analysis.
3. Does a replacement exist? If not, build it first. Never deprecate without an alternative.
4. What is the migration cost per consumer? Automate what is cheap; weigh manual work against maintenance cost.
5. What is the ongoing cost of not deprecating? Security risk, engineer time, complexity.

**Advisory versus compulsory:**

| Type | When to use | Mechanism |
|---|---|---|
| Advisory | Migration is optional and the old system is stable | Warnings, docs, nudges; consumers migrate on their own timeline |
| Compulsory | Old system has security risk, blocks progress, or costs too much | Hard deadline plus migration tooling, docs, and support |

Default to advisory. For versioned APIs, the notice periods, headers, and sunset behavior are defined in `instructions/api-versioning.instructions.md`.

## 2. Build the Replacement First

The replacement must cover all critical use cases of the old system, have documentation and a migration guide, and be proven in production. Do not announce deprecation against a "theoretically better" replacement.

## 3. Announce and Document

Write a deprecation notice that states status, replacement, removal date, reason, and concrete migration steps:

```markdown
## Deprecation Notice: <old thing>

**Status:** Deprecated as of <date>
**Replacement:** <new thing and migration guide link>
**Removal date:** <date or "advisory, no hard deadline">
**Reason:** <why>

### Migration Guide
1. <concrete step with example>
2. <concrete step>
3. <verification command>
```

For a versioned API, the migration guide must be published before the deprecation is announced, as the API versioning instruction requires.

## 4. Migrate Incrementally

Migrate consumers one at a time, not all at once. For each consumer:

1. Identify every touchpoint with the deprecated system.
2. Switch to the replacement.
3. Verify behavior matches with tests or integration checks.
4. Remove references to the old system.
5. Confirm no regressions.

**The Churn Rule:** the owner of the deprecated system is responsible for migrating its users, or for providing backward-compatible updates that require no migration. Do not announce deprecation and leave consumers to figure it out.

### Patterns

- **Strangler:** run old and new in parallel, route traffic incrementally (0% → 10% → 50% → 100%), then remove the old path.
- **Adapter:** keep the old interface while delegating to the new implementation, so consumers migrate on their own schedule.
- **Feature flag:** choose old or new implementation per consumer or cohort, then remove the flag and the old branch once everyone has moved.
- Incremental rollouts of either pattern follow `skills/shipping-and-launch/SKILL.md` for monitoring and rollback.

### Versioned API Migration

1. Add the new version alongside the old one under its own `/api/vN/` path; never break the old contract in place.
2. Keep additive changes in the current version when `instructions/api-versioning.instructions.md` classifies them as non-breaking.
3. Publish the `vN` → `vN+1` migration guide and the OpenAPI spec for the new version.
4. Mark old operations and fields `deprecated: true` in the old version's spec and emit the required deprecation headers.
5. Watch traffic per version with RED metrics (see `skills/observability-and-instrumentation/SKILL.md`) until the old version has zero active consumers.
6. After the sunset date, return the instructed `410 Gone` response pointing at the migration guide, then remove the old version's code and spec in a later change.

## 5. Database Schema Migrations (Expand/Contract)

A schema change is the riskiest migration because data cannot be rolled back by reverting a deploy. Never change a column in place: during a rollout, old and new code run at the same time, and one of them will query the old shape.

```text
EXPAND ──────────────→ MIGRATE ──────────────→ CONTRACT
add the new column,    backfill existing rows,  once no code reads the
nullable, alongside    dual-write old+new from  old column, drop it in
the old one            the app                  a later, separate deploy
```

**Worked example — renaming `name` to `full_name`:**

1. **Expand:** add `full_name` as nullable. Deploy.
2. **Dual-write:** write both `name` and `full_name` on every insert and update. Deploy.
3. **Backfill:** copy `name` to `full_name` in throttled batches so the table is not locked.
4. **Switch reads:** read `full_name`, keep dual-writing. Deploy and observe.
5. **Contract:** stop writing `name`, then drop it in a separate later deploy. If `name` is `NOT NULL`, make it nullable before the app stops writing it.

Steps 1–4 are independently deployable and reversible. Step 5 is not; back up what it deletes and verify restore.

**Rules:**

- **Additive first, destructive last and alone.** New nullable columns, tables, and indexes are safe in any deploy. Drops and renames get their own deploy after no code references the old shape.
- **Every migration has a tested down path.** Run the `down` before merging. A down restores shape, not data.
- **Backfill in batches, off the hot path.**
- **Build large indexes without blocking writes** (for example Postgres `CREATE INDEX CONCURRENTLY`).
- **Decouple risky cutovers with a feature flag.**
- Ship each phase as its own thin change; never pair a schema change with the code that depends on it in one deploy.

## 6. Zombie Code

Zombie code is code nobody owns but everybody depends on: no commits in 6+ months with active consumers, no maintainer, failing tests nobody fixes, vulnerable dependencies nobody updates, or docs pointing at systems that no longer exist.

**Response:** assign an owner and maintain it properly, or deprecate it with a concrete migration plan. Zombie code cannot stay in limbo.

## 7. Remove the Old System

Only after all consumers have migrated:

1. Verify zero active usage from metrics, logs, and dependency analysis.
2. Remove the code.
3. Remove associated tests, documentation, configuration, and feature flags.
4. Remove the deprecation notices.
5. Record the removal in the changelog and, for significant decisions, an ADR.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "It still works, why remove it?" | Unmaintained code accumulates security debt and complexity. |
| "Someone might need it later" | If needed later it can be rebuilt. Keeping it "just in case" costs more. |
| "Users will migrate on their own" | They will not. Provide tooling, docs, and incentives, or migrate them yourself. |
| "Just rename the column, it is one line" | Old and new code run together during rollout; expand/contract, never rename in place. |
| "I'll add the column and drop the old one in one migration" | That couples a safe add to a destructive drop. Drops get their own deploy. |
| "We'll write the rollback if we need it" | A migration with no down path is a deploy you cannot reverse. |
| "We can maintain both systems indefinitely" | Two systems double maintenance, testing, docs, and onboarding. |

## Red Flags

- Deprecated system with no replacement available
- Deprecation notice with no migration tooling or documentation
- Advisory deprecation that has sat for years with no progress
- Zombie code with no owner and active consumers
- New features added to a deprecated system
- Removing code without verifying zero active consumers
- Schema change and dependent code shipped in the same deploy
- Column renamed or dropped in place instead of expand/contract
- Migration merged with no tested down path, or a backfill that locks the table

## Verification

After a deprecation:

- [ ] Replacement is production-proven and covers all critical use cases
- [ ] Migration guide exists with concrete steps and examples
- [ ] All active consumers migrated, verified by metrics or logs
- [ ] Old code, tests, docs, config, and flags removed
- [ ] No references to the deprecated system remain
- [ ] Deprecation notices removed

After a schema migration:

- [ ] Change ships in additive phases (expand → backfill → contract), not one in-place edit
- [ ] Old and new code are both valid against the schema at every deploy step
- [ ] Each migration has a tested down path; backfills are throttled
- [ ] Destructive steps ship in their own deploy after no code references the old shape
