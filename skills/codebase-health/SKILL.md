---
name: codebase-health
description: Use when surveying a codebase for shallow modules and deepening opportunities, deciding where a seam belongs, or finding refactors that improve testability or navigability (especially when the codebase feels harder to change than it should). Not for defining domain terms or ADRs (use skills/domain-modeling/SKILL.md), and not for auditing recent feature work for optionality erosion (use skills/restore-futures/SKILL.md).
---

# Codebase Health

Surface architectural friction and propose **deepening opportunities**: refactors that turn shallow modules into deep ones. The aim is leverage for callers, locality for maintainers, and testability through clean seams.

This skill owns the architecture vocabulary and survey process. Domain language belongs to `skills/domain-modeling/SKILL.md` and `docs/glossary.md`; a behavior-preserving audit of recent feature work belongs to `skills/restore-futures/SKILL.md`. Do not duplicate either.

## Deep-Module Vocabulary

Use these terms exactly. Do not substitute "component", "service", "API", or "boundary".

| Term | Meaning |
|---|---|
| **Module** | Anything with an interface and an implementation: function, class, package, or tier-spanning slice. |
| **Interface** | Everything a caller must know: type signature, invariants, ordering, error modes, required config, performance. |
| **Implementation** | The body behind the interface. Use **adapter** when the seam is the topic. |
| **Depth** | Leverage at the interface: behaviour a caller or test can exercise per unit of interface learned. Deep = much behaviour behind a small interface; shallow = interface nearly as complex as implementation. |
| **Seam** | A place where behaviour can change without editing in that place; where a module's interface lives. |
| **Adapter** | A concrete thing that satisfies an interface at a seam. Role, not substance. |
| **Leverage** | What callers get from depth: more capability per unit of interface; one implementation pays back across call sites and tests. |
| **Locality** | What maintainers get from depth: change, bugs, knowledge, and verification concentrate in one place. |

### Principles

- **Depth is a property of the interface, not the implementation.** A deep module can be composed of small mockable parts internally; they are not part of the interface. Internal seams are private; the external seam is the interface.
- **Deletion test:** imagine deleting the module. If complexity vanishes, it was a pass-through. If complexity reappears across N callers, it was earning its keep.
- **The interface is the test surface.** Callers and tests cross the same seam. If you must test past the interface, the module shape is wrong.
- **One adapter means a hypothetical seam; two adapters mean a real one.** Do not add a seam unless something varies across it, typically production plus test.

### Designing for Testability

- Accept dependencies; do not create them.
- Return results; do not mutate through side effects.
- Keep the surface small: fewer methods, simpler parameters.

### Rejected Framings

- Depth as a ratio of implementation lines to interface lines rewards padding; use depth-as-leverage.
- "Interface" is wider than a TypeScript `interface` or public methods; it includes every fact a caller must know.
- "Boundary" is overloaded with DDD's bounded context; say seam or interface.

## Dependency Categories

Classify dependencies of a deepening candidate before proposing how it will be tested:

1. **In-process** — pure computation, in-memory state, no I/O. Always deepenable; test through the new interface directly, no adapter.
2. **Local-substitutable** — dependencies with local test stand-ins (in-memory filesystem, embedded database). Deepenable when a stand-in exists; test with the stand-in; keep the seam internal.
3. **Remote but owned** — your own services across a network boundary. Define a **port** (interface) at the seam; inject an HTTP/gRPC/queue adapter for production and an in-memory adapter for tests. The logic stays in one deep module.
4. **True external** — third-party services you do not control. Inject the dependency as a port; tests supply a mock adapter.

## Survey Process

Run for a periodic health check or when the user names an area.

1. **Scope before scanning.** If the user named a module, subsystem, or pain point, use it. Otherwise inspect recent history (`git log --oneline`) and follow hot spots that keep changing; widen only if changes are scattered. Put extra weight on recently changed code: deepening pays off where future change is likely.
2. **Read domain context first.** Read `docs/glossary.md` and relevant `docs/adr/` entries. Do not re-litigate settled ADRs; if a candidate contradicts one, surface it only when the friction is real and mark the conflict explicitly.
3. **Walk the codebase** (use a fresh-context subagent when the codebase is large) and note friction: understanding one concept requires bouncing between many small modules; interfaces nearly as complex as implementations; pure functions extracted for testability while bugs hide in their callers; coupling leaks across seams; untested or hard-to-test areas.
4. **Apply the deletion test** to suspected shallow modules. "Complexity concentrates when deleted" is the signal.
5. **Classify dependencies** for each candidate from the categories above.
6. **Write a ranked report** to `artifact/task/<task-name>/codebase-health.md` (honor an explicit one-off path; for a spec-associated task use `artifact/<spec_id>/codebase-health.md`). Keep prototype or report assets out of source directories.

Each candidate card contains:

- **Modules/files** involved.
- **Problem**: the friction in terms of depth, leverage, or locality.
- **Proposed deepening**: plain-language change, not an interface design yet.
- **Dependency category** and how tests would work through the new interface.
- **Deletion test** result.
- **Benefits**: leverage, locality, testability.
- **Recommendation strength**: `Strong`, `Worth exploring`, or `Speculative`.
- **ADR conflict** only when real and worth reopening.

End with **Top recommendation**: which candidate to tackle first and why. Use `docs/glossary.md` terminology for domain names and the vocabulary above for architecture.

## After the Survey

Do not propose interfaces during the survey. Ask the user which candidate to explore, then:

- **Grill the chosen candidate.** Follow `skills/grilling/SKILL.md` and `skills/domain-modeling/SKILL.md`: constraints, dependencies, seam placement, what sits behind the seam, which tests survive. Update `docs/glossary.md` inline when a term settles; offer an ADR only under the three criteria in domain-modeling.
- **Design it twice when alternatives matter.** Spawn 3+ fresh-context subagents with `subagent`, each given a different constraint (minimize interface, maximize flexibility, optimize the common caller, ports-and-adapters for cross-seam dependencies). Each returns interface, usage example, what the implementation hides, dependency strategy, and trade-offs. Compare on depth, locality, and seam placement, then recommend one design or a hybrid. Do not present a menu without a recommendation.
- **Hand off behavior-preserving cleanup.** If the candidate is largely a behavior-preserving refactor of recent feature work, send it through `skills/restore-futures/SKILL.md` for the audit report and prioritized plan. Use `skills/writing-plans/SKILL.md` when the user wants the refactor implemented. Do not auto-apply refactors.
- **Record the outcome** in `work.md` and link the report.

## Anti-Patterns

- Proposing an interface before the candidate is chosen.
- Naming a seam without at least two justified adapters.
- Saying "component", "service", "API", or "boundary" instead of the vocabulary above.
- Scanning the whole repository when the user named a target.
- Re-suggesting something an ADR already settled without real friction.
- Proposing speculative abstractions without two concrete call sites or a glossary concept.
- Redefining `docs/glossary.md` terms here instead of routing through domain-modeling.
- Auto-applying refactors or changing business behavior in a health pass.

---
