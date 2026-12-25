---
description: Diagnose a bug or performance regression with a red-capable feedback loop
agent: developer
---

Diagnose the bug or regression described by: `$ARGUMENTS`

- Load and follow `skills/diagnosing-bugs/SKILL.md`.
- If `$ARGUMENTS` is empty or too vague to reproduce, ask the user for the symptom, expected vs actual behavior, and environment before changing code.
- Build and run a tight feedback loop that goes red on the reported symptom before editing implementation code. Redact secrets from all output.
- Reproduce and minimize the failure, test hypotheses, fix the root cause, and add a regression test.
- Run the relevant tests and linters. Summarize the reproduction, root cause, change, verification evidence, and any residual risk.
- If you discover a spec gap or scope change, stop and record the contradiction or decision rather than guessing.
