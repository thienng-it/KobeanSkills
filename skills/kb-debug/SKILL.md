---
name: kb-debug
description: >-
  Systematic root-cause debugging and regression fixing with a 3-retry circuit
  breaker and scoped self-learning capture to .kobean/memory.yaml. Reproduces
  failures, proves root cause, writes a failing regression test, and applies the
  smallest fix.
---

# `kb-debug` — Systematic Root-Cause Debugging

Distilled from **Superpowers** (`systematic-debugging`, `test-driven-development`), **Trail of Bits** (`regression-hunt`, `patching-bugs`, `post-patch-validation`), and **Ponytail** (`full` minimal-change mode).

## Active Role Loaded by This Skill
- [`~/.kobean/roles/debugger.yaml`](../../roles/debugger.yaml) *(`max_retries: 3`, `escalates_to: architect`)*

---

## Iron Law of `kb-debug`

> **NEVER apply a speculative code edit before reproducing or proving the root cause.** Guess-and-check patching masks bugs and creates regressions.

## Procedure

### Phase 1: Reproduce, Observe & Check Scoped Memory
1. Read the exact error message, stack trace, failing test output, or browser console/network log (`chrome-devtools-mcp` if a web UI bug).
2. If `.kobean/memory.yaml` exists, check known pitfalls for the failing domain (`kobean memory list --scope <scope>`).
3. Run the smallest command that reliably reproduces the failure and inspect recent history (`git log -n 10 --oneline`, `git diff`) if it is a regression.

### Phase 2: Trace, Form a Single Hypothesis & Enforce Circuit Breaker
1. Trace data flow backward from failure to the origin of the bad state.
2. Check **every caller** of the affected function using `graphify` or `grep` (fix the root cause once in shared code, never via defensive band-aids at one call site).
3. State your root-cause hypothesis in 1–2 sentences and verify it against code or a minimal diagnostic log.
4. **Circuit-Breaker Cap (`max_retries: 3`):** If 3 distinct hypotheses/edits fail to resolve the failure, **stop editing immediately**, emit `status: "ESCALATE"`, and hand off your reproduction command + root-cause evidence to `escalates_to` (`architect` or User) with 2 concrete options.

### Phase 3: Regression Test First (RED)
1. Write an automated test in `tests/` that reproduces the exact bug and fails with the observed error.
2. If `.beads/` is active, claim or create the bug bead (`bd create "Fix: <bug summary>" -t bug -p 1`).

### Phase 4: Minimal Fix, Verification & Self-Learning Capture (GREEN)
1. Apply the **smallest complete fix** that resolves the root cause and remove temporary diagnostic logs.
2. Run the new regression test **plus** the full test suite for all callers touching the modified module.
3. Close the Bead issue (`bd close <id> --reason "Root cause: ...; fixed in ..."`).
4. **Safe Self-Learning Capture (`.kobean/memory.yaml`):**
   - If the user gave an explicit repo rule (*"Always use X instead of Y here"*), record it immediately via `kobean memory add --scope <scope> --trigger "<when>" --rule "<imperative>" --source "kb-debug"` and confirm in 1 line.
   - If debugging uncovered a non-obvious, recurring repo-specific root cause (never generic truisms, task state, or secrets), include `learned_candidate` and propose a 1-line confirmation: *"Save repo rule to `.kobean/memory.yaml` (`[scope]`): '<rule>'? (y/N)"*.

## Output Format
1. **Root Cause:** 1-paragraph explanation of *why* the bug happened.
2. **Fix & Regression Test:** Clickable links to the modified file(s) and new test.
3. **Ponytail Footer:** Callers checked, what was skipped, any `learned_candidate`, and residual risk.

> **Next Compass:** Run `kb-review` to verify blast radius and security · *Alt:* Run `kobean memory add` if you want to persist the root-cause rule.
