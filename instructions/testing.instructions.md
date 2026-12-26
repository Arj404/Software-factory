---
applyTo: "**"
---

# Testing Standards

## Organization

- Place tests in a dedicated top-level directory mirroring the source structure:
  - `test/unit/` — isolated unit tests for individual functions and classes.
  - `test/integration/` — tests for module interactions, database, and API integrations.
  - `test/contract/` — contract tests for API boundaries and service interfaces.
  - `test/e2e/` — end-to-end tests for full user flows (when applicable).
- Name test files to clearly indicate scope: `test_<module>.py`, `<module>.test.ts`, `<module>_test.go`.

## Test Design

- Use the `skills/tdd/SKILL.md` workflow for behavioral changes: write the failing test first, then the smallest implementation that passes it.
- Each test MUST be isolated and independent; no shared mutable state between tests.
- Follow the Arrange-Act-Assert (AAA) pattern for clarity.
- Test through public interfaces and agreed seams, not private implementation details.
- Avoid tautological assertions, implementation-coupled tests, and mock drift; expected values must come from an independent source of truth.
- Test both expected behavior (happy path) and edge cases (boundary values, nulls, errors, empty inputs).
- Use descriptive test names that document the expected behavior (e.g., `test_returns_404_when_user_not_found`).

## Mocking and Isolation

- Mock external dependencies (databases, APIs, file systems) in unit tests.
- Use dependency injection to make components testable without deep mocking.
- Prefer lightweight fakes over complex mocking frameworks when possible.
- Integration tests SHOULD use real dependencies (e.g., test database) in controlled environments.

## Coverage and Quality

- Track and report test coverage; aim for ≥80% line coverage on critical business logic.
- Coverage alone is not sufficient; ensure tests assert meaningful behavior, not just execution.
- All tests MUST pass before merging to the main branch.
- Document how to run the full test suite and individual test categories in the project README.

## Optional Test Registry and Regression Ledger

Adopt these light conventions only when the repository needs them; keep existing test layout and runners.

### Test registry (`docs/tests.md`)

- Records stable TEST-IDs (e.g., `TEST-ORDER-001`) for behaviors that need durable verification evidence. Each entry names the source requirement, risk, or bug it protects; the state (`missing`, `in progress`, `unverified`, `covered`, `not applicable`); an owner; the acceptance command; and the evidence location.
- One owner per fact: the TEST-ID definition lives only in `docs/tests.md`. Specs, plans, and the regression ledger reference the ID rather than restating its definition.
- Do not mirror every test function. The registry indexes why evidence matters and where it lives; test code remains the executable fact.
- `not applicable` requires a reason (for example a type or lint guard); "hard to test" is not one. A bug fix links a TEST-ID or records why automation is not possible plus manual verification evidence.

### Regression ledger (`docs/regressions.md`)

- Use only when the repository has roughly three or more interdependent modules or has already had an "A broke B" incident. Each module entry records downstream consumers, dependency evidence (the graph or reproducible scan command that derives those edges), the executable acceptance command, and the propagation rule (when a change requires rerunning downstream modules versus when an internal-only change is exempt).
- Reference TEST-IDs rather than copying them. Mark dependency edges that cannot be established mechanically as `unverified`; an affected unverified edge blocks an all-green verdict until confirmed.
- Verdicts come from exit codes of the acceptance commands, not model review. Refresh the ledger from reproducible evidence when dependencies change.

## References

- Follow [copilot](copilot.instructions.md) for Copilot behavior rules.
- Follow [quality](quality.instructions.md) for quality metrics and analysis.
