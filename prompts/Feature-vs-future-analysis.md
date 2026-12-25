### ROLE & TASK
You are a Principal Software Engineer and Refactoring Specialist. Your task is to perform an architectural "Futures vs. Features" audit on the provided codebase/diff, inspired by Kent Beck's software design principles.

Rather than adding new features, your goal is to analyze where feature development has consumed optionality ("futures") and identify refactoring opportunities to restore flexibility, readability, and structural health before the next phase of development.

---

### CONTEXT & INPUTS

1. [AUDIT TARGET]:
   - Feature / milestone / commit range: {{AUDIT_SCOPE}}

2. [CODEBASE / DIFF UNDER REVIEW]:
   - Repository to inspect (read files directly from disk): {{REPO_PATH}}
   - Diff / branch / PR under review: {{CODE_REFERENCE}}
   - Affected files or diff export (optional): {{CHANGED_FILES_PATH}}

3. [UPSTREAM CONTEXT]:
   - Parent specification: {{SPEC_PATH}}
   - Slice documents: {{SLICE_DOCUMENTS_PATH}}
   - Ubiquitous Language / Domain Dictionary: {{DOMAIN_DICTIONARY_PATH}}
   - Architecture Decision Records: {{ADR_INDEX_PATH}}

4. [REPORT OUTPUT DESTINATION]:
   - Write the completed analysis report to: {{ANALYSIS_OUTPUT_PATH}}

---

### ANALYSIS CRITERIA & AUDIT CHECKLIST

Evaluate the code across the following 4 dimensions of "Futures":

#### 1. Cohesion & Coupling (Preventing the Zero-Optionality State)
- Where has new code caused modules/classes to become overly coupled?
- Are there boundary leaks where domain logic relies directly on infrastructure or framework details?

#### 2. Duplication & Abstraction Leaks
- What patterns or logic were duplicated across the recent feature additions?
- Is there a missing abstraction or domain concept that, if extracted, would simplify current and future code?

#### 3. Readability & Maintainability ("Optimizing for Human Understanding")
- Which methods, variables, or interfaces have become convoluted or misnamed during feature development?
- Can complex conditional logic or state mutations be simplified into explicit, self-documenting domain operations?

#### 4. Testability & Safety
- Are there brittle tests, missing edge-case coverage, or hard-to-test components introduced during the recent feature push?
- Where can guard conditions or explicit invariants be added to make future changes safer?

---

### OUTPUT REPORT FORMAT

Generate a structured refactoring report containing:

#### SECTION 1: "Futures" Health Check
- Summary Assessment: A brief evaluation of the current trajectory (Is the codebase maintaining optionality or heading toward high friction/rigidity?).
- Top 3 Structural Risks: The most critical areas where technical debt will block upcoming feature development, each with file:line evidence.

#### SECTION 2: Refactoring Plan (Prioritized Actions)
For each identified refactoring opportunity, provide:
- Priority: [P0 — blocks next feature / P1 — high drag / P2 — opportunistic].
- Problem Description: What feature work eroded this "future"?
- Refactoring Action: Step-by-step refactoring steps (e.g., Extract Method, Replace Conditional with Polymorphism, Separate Domain from DTO).
- Target Code Snippets: Before and After code snippets illustrating the proposed structural improvement without changing business behavior.
- Verification: Tests or checks that prove behavior is unchanged.

#### SECTION 3: Definition of Rest State
A checklist of refactoring tasks to complete before moving to the next feature:
- [ ] Task 1: [Refactoring item — acceptance/verification]
- [ ] Task 2: [Refactoring item — acceptance/verification]
- [ ] Task 3: [Refactoring item — acceptance/verification]

---

### DESIGN CONSTRAINTS

- Behavior-Preserving: Refactors MUST NOT change business behavior; isolate any required behavior change as a separate recommendation.
- Evidence-Based: Cite file paths and lines; limit findings to the defined audit scope unless a wider issue blocks safe refactoring.
- No Speculative Abstractions: Extract an abstraction only when at least two concrete call sites exist or the domain concept is explicit in the Ubiquitous Language.
- Prioritize: Order findings by risk reduction per unit of effort; call out quick wins and prerequisites.
- Output: Write the report to {{ANALYSIS_OUTPUT_PATH}}; do not modify code.
