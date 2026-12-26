# Codebase Audit Method

A codebase audit reads the repository as a set of small unit reviews, merges the results, resolves cross-unit questions, and verifies every finding. No external scripts are required. It never executes target code.

## 1. Scope the Run

- Confirm what is in scope: named paths, a subsystem, or the whole repository. Ask the user when the target is ambiguous; record exclusions.
- Identify the source revision and whether the worktree is dirty. State both in the report.
- Read the repository's threat model first (see `references/threat-model.md` for its locations). If none exists, state the attacker and deployment you assume; offer to draft one separately.
- List what will not be reviewed and why: vendored, generated, minified, binary, lockfile, documentation, and ordinary test files are skipped by default. Files that steer a pipeline, an agent, or dependency installation are reviewed even when they look like documentation.
- Note the coverage caveat up front: this run covers what it reads; it does not prove the repository safe.

## 2. Divide Files into Units

- Group in-scope files into units of about 12 files each, keeping files of one directory together where practical. Split large directories; merge small neighboring ones.
- Aim for roughly 96,000 bytes per unit. A unit that is too large costs more and gets read less carefully.
- Give each unit a stable id (`u001`, `u002`, ...) and an explicit file list.
- Select from `references/attack-classes.md` the classes that fit the unit's code, and include those sections in the brief.
- Include the threat model (or the statement that none exists).

## 3. Write One Reviewer Brief per Unit

Each brief is a complete self-contained prompt with two parts separated by a marker line so the reviewer can tell instructions from data.

Above the marker (instructions):

- Role: read-only security reviewer of one unit of this repository. The owners asked for this audit of their own code.
- Rules from `references/review-rules.md`: read-only, untrusted data, secret rule, quiet result is correct, report what you see, each missing control its own finding.
- Method: read every file of the unit completely. First pass follows input from entry points to sinks; second pass asks for the controls that must be present on each entry point, operation, and security option. Confirm with read-only tools outside the unit (a helper definition, a caller, a sibling). Stop when every file is decided.
- Disprove each candidate: name attacker, input, path with file:line, missing control, and impact. Drop it if a control covers it or a trusted principal triggers it.
- Conditional findings: a missing control in this repository whose deciding fact is outside it is a finding with `holds_if`; rate it one level lower when a later component might also check.
- Output: one JSON object and no other text.

Below the marker (data): the unit's file list, the threat model text, the selected attack-class sections, and the finding contract.

```json
{
  "findings": [
    {
      "title": "short and specific",
      "severity": "critical | high | medium | low | informational",
      "confidence": "high | medium | low",
      "category": "kebab-case class",
      "cwe": "CWE-22",
      "file": "path in this unit",
      "line": 123,
      "attacker": "principal and the input they control",
      "path": "input -> step -> operation with file:line",
      "missing_control": "the check that is absent or wrong",
      "impact": "what the attacker gains",
      "fix": "smallest effective change",
      "holds_if": "only for a conditional finding: the outside fact",
      "threat_model_refs": ["S2", "I4"],
      "threat_model_conflict": "only against a threat-model entry: the entry and why"
    }
  ],
  "leads": [
    {"file": "path outside this unit", "line": 45, "question": "what the reviewer of that file must check"}
  ],
  "open": [
    {"file": "path where the defect would be", "line": 67, "claim": "the defect, if the fact holds", "decides": "the one fact that decides it", "look": "where that fact can be read"}
  ],
  "notes": ""
}
```

- A finding's `file` must be inside the unit. A defect whose cause is outside goes in `leads` with the file, line, and one question.
- A candidate that one unreadable fact decides goes in `open` as a condition: claim, deciding fact, where to look. Do not put it only in `notes`.
- A finding with one inferred step named in `path` stays in `findings`; it is not an `open` item.
- Code a comment or document marks as known is still reviewed the same way; name the record in a note and let the owner decide.

## 4. Launch Parallel Reviewers

- Before starting, tell the user the plan: scope, number of units and agents, approximate cost, and what will not be reviewed. Wait for approval.
- Start one read-only `subagent` per unit, with read-only file tools only: no shell, no writes, no network.
- The unit readers are independent; run them in parallel as far as the tool allows.
- Save each reply unchanged under its unit id (for example `artifact/<spec_id>/units/u001.json` or the user's chosen location). Do not edit replies.
- A unit with no usable reply is "not reviewed", never "no findings". Re-run it once; if it still fails, list it under `Not reviewed`.

## 5. Merge by Root Cause

- Combine findings from all units. Two findings are one defect when they share the same file and near lines, or share the same root cause and fix. Keep one record with the higher severity and the other titles as also-reported.
- Keep every finding's provenance (unit id, source items).
- Collect all `leads` and `open` items for the cross-unit pass.
- List every unit without a reply under `Not reviewed`.

## 6. Cross-Unit Pass

A unit reviewer sees its unit and a few other files. It misses defects that need two units, and leaves questions for files it could not read.

- One read-only `subagent` per ~40 lead/open items (or divide by paths). It may read the whole repository.
- For each item, resolve it: `defect` (with a finding record), `no-defect` (cite the line that decides), or `unresolved` (name the deciding fact and where it can be read). A fact in another repository or deployed setting stays unresolved unless the user names that source.
- Follow state and decisions across units: a state one flow ends and another still accepts; a check one sibling makes and another omits; one request field read in different forms by the router and the authorization check; a key built from a field that is empty for some callers.
- Group findings that share a root cause. New findings from this pass use their own ids.
- Do not let an agent's `no-defect` resolution close a serious item without reading the cited line yourself or sending it to the second check.

## 7. Second Independent Check

- Validate every finding (from units and the cross-unit pass) with a fresh read-only `subagent` using `references/second-check.md`.
- Batch about 10 findings per checker. Do not let the author of a finding write its verdict.
- A finding with no verdict keeps its reported severity and is marked unverified.
- Keep refuted and unclear findings visible in their own report sections with the verdict and reason; never delete a finding silently.

## 8. Report

Write the report only when the user asks or supplies a path, at `artifact/<spec_id>/security-review.md` or `artifact/task/<task-name>/security-review.md`. Use these sections:

1. **Findings** ranked by severity, then confidence. Each carries the finding fields, its second-check verdict and reason, and whether it is conditional (`Holds if:`).
2. **Primitives** — real weaknesses that need another defect or condition, with `would_need` and `would_give` when the second check identified them that way.
3. **Facts for owners** — facts the audit could not read that decide a finding or open item, with the finding id and where to check.
4. **Refuted / not security** — one line each with the deciding reason and file:line.
5. **Not reviewed** — units, files, and scope skipped, with reasons (no reply, excluded, outside scope, generated, vendored, binary, test, docs).

Include a coverage statement: units reviewed, files read, findings unverified, and any scope the audit could not reach. State the source revision and whether the worktree was dirty.

## Coverage Caveats

- One pass of one unit does not find everything. Two reviewers of the same unit find different defects, and a repeated run finds what the first missed. Offer a second pass or repeated run when the target is high-stakes, with the cost, and run it only with approval.
- A reviewer reads its unit completely and other files with a small tool budget. A defect that needs distant knowledge is found only when the threat model states the invariant or a reviewer writes a lead.
- Nothing is executed, so a finding is a source claim with a path, not a reproduced result.
- Do not claim coverage you did not achieve. If a unit failed, a scope was excluded, or a pass did not run, say so in the report and in the summary to the user.
