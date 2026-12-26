---
name: kb-debug
description: >-
  Systematic root-cause debugging and Karpathy Surgical-Diff regression fixing
  with a 3-retry circuit breaker, 2-tier memory index/hit lookup, and
  proposal-only kobean memory mine learning capture.
---

# `kb-debug` — Systematic Root-Cause Debugging

Distilled from **Superpowers** (`systematic-debugging`, `test-driven-development`), **Trail of Bits** (`regression-hunt`, `patching-bugs`, `post-patch-validation`), and **Ponytail** (`full` minimal-change mode).

## Active Role Loaded by This Skill
- [`~/.kobean/roles/debugger.yaml`](../../roles/debugger.yaml) *(`max_retries: 3`, `escalates_to: architect`)*

---

## Iron Law of `kb-debug`

> **NEVER apply a speculative code edit before reproducing or proving the root cause.** Guess-and-check patching masks bugs and creates regressions.

## Procedure

### Phase 1: Reproduce, Observe & Check 2-Tier Scoped Memory
1. Read the exact error message, stack trace, failing test output, or browser console/network log (`chrome-devtools-mcp` if a web UI bug).
2. If `.kobean/memory.yaml` exists, run `kobean memory index --scope <scope>` first (~10t/entry), fetch matching rules via `kobean memory list --scope <scope>`, and call `kobean memory hit <MEM-ID>` if a known rule pinpoints the defect.
3. Run the quietest targeted command that reliably reproduces the failure (prefer `kobean exec -- <cmd>` for redacted `0700` log tee and `<= 25` diagnostic lines) and inspect recent history (`git log -n 10 --oneline`, `git diff`) if it is a regression.

### Phase 2: Trace, Form a Single Hypothesis & Enforce Circuit Breaker
1. Trace data flow backward from failure to the origin of the bad state.
2. Check **every caller** of the affected function using `graphify` or `grep` (fix the root cause once in shared code, never via defensive band-aids at one call site).
3. State your root-cause hypothesis in 1–2 sentences and verify it against code or a minimal diagnostic log.
4. **Circuit-Breaker Cap (`max_retries: 3`):** If 3 distinct hypotheses/edits fail to resolve the failure, **stop editing immediately**, emit `status: "ESCALATE"`, and hand off your reproduction command + root-cause evidence to `escalates_to` (`architect` or User) with 2 concrete options.

### Phase 3: Regression Test First (RED)
1. Write an automated test in `tests/` that reproduces the exact bug and fails with the observed error.
2. If `.beads/` is active, claim or create the bug bead (`bd create "Fix: <bug summary>" -t bug -p 1`).

### Phase 4: Surgical Fix, Verification & Self-Learning Mining (GREEN)
1. Apply the **smallest complete surgical fix** (Karpathy Surgical-Diff law: touch only lines tied to the root cause, never reformat neighbors, remove temporary diagnostic logs and self-created orphans only).
2. Run the new regression test **plus** targeted test suites for all callers touching the modified module, and verify `kobean role verify debugger` exits `0` (`freeze:` respected).
3. Close the Bead issue (`bd close <id> --reason "Root cause: ...; fixed in ..."`).
4. **Safe Self-Learning Capture & Optional Log Mining (`.kobean/memory.yaml`):**
   - If the user gave an explicit repo rule, record it immediately via `kobean memory add --scope <scope> --trigger "<when>" --rule "<imperative>" --source "kb-debug"`.
   - For non-obvious failure logs, optionally run proposal-only `kobean memory mine <log-file>` (`shield`-checked, never auto-mutates `memory.yaml`) and ask 1-line user confirmation before `kobean memory add`.

## Output Format
1. **Root Cause:** 1-paragraph explanation of *why* the bug happened.
2. **Fix & Regression Test:** Clickable links to the modified file(s) and new test.
3. **Ponytail Footer:** Callers checked, what was skipped, any `learned_candidate`, and residual risk.

> **Next Compass:** Run `kb-review` to verify blast radius and security · *Alt:* Run `kobean memory add` if you want to persist the root-cause rule.
