---
name: tdd
description: Test-driven development for features and bug fixes. Use when implementing behavior test-first, mentioning red-green-refactor, or adding integration tests. Not for post-hoc test writing to justify finished code or tests at unconfirmed seams.
---

# Test-Driven Development

TDD is the red → green loop. This skill keeps that loop producing tests that protect behavior instead of tests that merely mirror implementation.

Announce at the start: "I'm using the TDD skill to implement this test-first."

## What a Good Test Is

Tests verify behavior through public interfaces, not implementation details. A good test reads like a specification. It should survive a refactor because it only depends on the contract, not on internal calls or private state.

Before writing any test, identify the **seams** — the public boundaries where behavior is observable — and confirm them with the user when they are not already obvious from the plan. Give each proposed seam a one-line note on what it catches and what it misses. Do not write tests at unconfirmed seams.

## The Loop

1. **Red:** write one failing test for one behavior. Run it and confirm it fails for the expected reason, not because of a setup error.
2. **Green:** write only the smallest implementation that makes the test pass.
3. **Repeat:** move to the next vertical slice and repeat. Do not write a batch of tests before the implementation.

Refactoring is not part of the red → green loop. Keep behavior-preserving cleanup in the review/restoration stage unless a small refactor is required to make the next failing test possible.

## Anti-Patterns

- **Implementation-coupled:** mocks internal collaborators, tests private methods, or verifies through a side channel instead of the public interface. The test breaks on refactor while behavior is unchanged.
- **Tautological:** the assertion recomputes the expected value the same way the code does, so it can never disagree with the code. Expected values need an independent source of truth: a known-good literal, a worked example, or the spec.
- **Mock drift:** a boundary mock returns, raises, or writes something the real dependency would never produce. Take mock behavior from an independent source: recorded responses, dependency docs or types, or a contract test.
- **Horizontal slicing:** writing all tests first and all implementation later. Work one vertical slice at a time so each test responds to what the previous cycle taught you.
- **Test-only-for-coverage:** assertions that only check that something returned or did not throw, without checking the meaningful outcome.

## Bug Fixes

For a bug, first write a test or other runnable loop that reproduces the reported failure and goes red for the right reason. Minimize the reproduction, fix the root cause, rerun the test, and keep the regression test. See `skills/diagnosing-bugs/SKILL.md` when the reproduction is hard to build.

## Project Standards

Load and follow the project's testing standards and existing test patterns before choosing directories, runners, or fixtures. Use the repository's established layout; do not impose a new directory convention on an existing codebase.

## Test Registry

When the repository keeps the optional registry at `docs/tests.md`, link new or changed behavior to its TEST-ID (or add one) and include the acceptance command. The registry owns why a behavior matters and where its evidence lives; test code remains the executable fact. Do not duplicate TEST-ID definitions in other documents.
