---
description: Generate or update the spec registry — an index of all specs with status, type, and links
agent: product
---

Generate or update the **spec registry** at `artifact/registry.md`.

- Scan canonical `docs/specs/Spec-<NN>.md` files (and `docs/specs/<spec_id>.md` for non-`SPEC-<NN>` IDs), exclude `artifact/registry.md` and legacy `.copilot/spec/REGISTRY.md` from the spec set.
- Deduplicate by `spec_id`. When both locations contain a spec, use the canonical spec's data and link; use a legacy spec only when it is the sole available copy.
- Read the YAML frontmatter from each selected spec to extract: `spec_id`, `type`, `status`, `approved_by`, `approved_date`.
- Read the first heading (`# Spec: ...`) for the title.
- Check canonical `research.md`, `recommendation.md`, `plan.md`, and `worklog.md` under `artifact/<spec_id>/`.
- Generate a comprehensive index:

```markdown
# Spec Registry

> Auto-generated index of all specifications. Last updated: {YYYY-MM-DD}

## Summary

| Status | Count |
|--------|-------|
| draft | {n} |
| approved | {n} |
| in-progress | {n} |
| done | {n} |

## All Specs

| ID | Title | Type | Status | Approved | Artifacts |
|----|-------|------|--------|----------|-----------|
| {spec_id} | {title} | {type} | {status} | {date or —} | research ✓ recommendation ✓ plan ✓ worklog ✓ |
| … | … | … | … | … | … |
```

- Sort by status (in-progress first, then approved, then draft, then done).
- Use ✓/✗ to indicate which artifacts exist.
- Link each spec ID to the selected canonical spec file, or to the legacy file when it is the only copy.
- Write or overwrite only `artifact/registry.md`; leave legacy registry files untouched.
