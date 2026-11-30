---
name: kb-review
description: >-
  Multi-role verification gate combining Ponytail code review, Trail of Bits
  security, betterleaks, osv-scanner, kobean ui check, WCAG 2.2, perf, and QA
  with a 2-cycle review-fix circuit breaker and memory.yaml lesson capture.
---

# `kb-review` — Code Review, Security, UI, Perf, A11y & QA Gate

Distilled from **Ponytail** (`ponytail-review`), **Superpowers** (two-stage review & `verification-before-completion`), **Trail of Bits** (`differential-review`, `insecure-defaults`, `sharp-edges`, `fp-check`, `supply-chain-risk-auditor`), **Betterleaks**, **OSV-Scanner**, and **Addy Osmani Web Quality Skills**.

## Active Roles Loaded by This Skill
- [`~/.kobean/roles/reviewer.yaml`](../../roles/reviewer.yaml) *(spec compliance, blast radius, bloat cut; `escalates_to: architect`)*
- [`~/.kobean/roles/security.yaml`](../../roles/security.yaml) *(`betterleaks`, `semgrep`, OWASP, `fp-check`; `escalates_to: user`)*
- [`~/.kobean/roles/supply-chain.yaml`](../../roles/supply-chain.yaml) *(`osv-scanner`, dependency skepticism)*
- [`~/.kobean/roles/performance.yaml`](../../roles/performance.yaml) *(Core Web Vitals, query plans — when UI/API/DB changed)*
- [`~/.kobean/roles/a11y-auditor.yaml`](../../roles/a11y-auditor.yaml) *(WCAG 2.2 AA & `kobean ui check` — when UI changed)*
- [`~/.kobean/roles/qa.yaml`](../../roles/qa.yaml) *(test suite execution & `spec.md` scenario verification)*

---

## Procedure

### 1. Gather the Diff & Blast Radius
1. Inspect exact scope (`git status --short`, `git diff HEAD`) and check callers/dependents via `graphify` (`graphify-out/graph.json`) or `grep`.
2. If reviewing a scoped build role's work, verify write isolation via `kobean role verify <role>`.

### 2. Run Automated Security & Supply-Chain Scanners First
1. **Secrets Gate:** Run `betterleaks dir . -v`.
2. **Supply-Chain Gate (if manifests/lockfiles changed):** Run `osv-scanner scan .` (or `npm audit --omit=dev` / `uv pip check`); flag any new package replaceable by `< 20` lines of stdlib code.
3. **Static Analysis & `fp-check`:** Audit changed code against `references/checklists/owasp.md` (IDOR, fail-open defaults, unvalidated inputs, missing timeouts, CI injection). Confirm a real source-to-sink path before reporting any `CRITICAL`/`HIGH` security issue.

### 3. Two-Stage Code Review (`reviewer` Role)
- **Stage 1 — Spec & Contract Compliance:** Verify every scenario in `spec.md`, `plan.md`, and `threats.md` without drift.
- **Stage 2 — Code Quality & Ponytail Economy:** Cut dead code, single-use abstractions, and unnecessary wrappers; verify trust-boundary error handling and branch coverage.

### 4. Conditional UI, Perf & Atlas Audits
- If frontend/UI files changed: run `kobean ui check` (exit `0` required; `--strict` for release polish) and verify `references/checklists/wcag.md` + `references/checklists/perf-budgets.md` via `chrome-devtools-mcp`.
- If `docs/atlas/` exists: run `kobean atlas check` to detect broken `file:start-end` citations or stale pages.

### 5. QA Verification Gate (`qa` Role — Mandatory)
- Run actual test commands (`vitest`, `node --test`, `playwright`, `pytest`) **in this turn** and map each `spec.md` scenario to its passing test.

### 6. Review-Fix Circuit Breaker (`2` Cycles Max) & Learning Capture
- **Warm Reuse:** When fixes are needed, message the existing warm build subagent via `send_message` instead of spawning a cold replacement.
- **Ping-Pong Cap (`2` cycles):** If `reviewer`/`security`/`a11y-auditor` and the build role fail to resolve a finding after **2 review-fix rounds**, **halt automatic retries** and escalate a crisp 2-option trade-off to `escalates_to` (`architect` or **User**).
- **Self-Learning Capture:** For any recurring, non-obvious repo-specific defect caught in review, propose saving a concise rule to `.kobean/memory.yaml` (`kobean memory add --scope <scope> --trigger "<when>" --rule "<imperative>" --source "kb-review"`).

## Output Format (Gate Report)

```markdown
## Review & Verification Gate: `PASS` | `BLOCK`

| Gate | Verdict | Summary |
| :--- | :--- | :--- |
| Spec Compliance (`reviewer`) | PASS/BLOCK | ... |
| Code Economy (`ponytail`) | PASS/WARN | ... |
| Secrets & AppSec (`security`) | PASS/BLOCK | `betterleaks`: 0 findings; ... |
| Supply Chain (`supply-chain`) | PASS/BLOCK | ... |
| UI, A11y & Perf (`ui check`/`a11y`/`perf`) | PASS/N/A | ... |
| Test Suite (`qa`) | PASS/BLOCK | `<exact test command & result>` |

### Findings (Sorted by Severity: CRITICAL -> HIGH -> MEDIUM -> LOW)
1. **[SEVERITY] `path/to/file.ts:123`** — <problem> -> <minimal fix>
```

> **Hard Rule:** Any `CRITICAL` or `HIGH` finding, any `betterleaks` hit, any `kobean ui check` error, or any failing test sets the verdict to **`BLOCK`**.

> **Next Compass:** Run `kb-ship` or `kb-git` to prepare the PR/release · *Alt:* Fix `BLOCK` findings and re-run `kb-review` (max 2 cycles before escalating).
