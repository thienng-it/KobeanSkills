---
name: kb-review
description: >-
  Multi-role verification gate combining Ponytail review, Trail of Bits AppSec,
  kobean shield, betterleaks, osv-scanner, kobean ui check, optional 2nd-model
  cross-review, and 2-cycle circuit breakers.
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

### 1. Gather the Diff, Blast Radius & 2-Tier Memory
1. Inspect exact scope (`git status --short`, `git diff HEAD`), check callers via `graphify` (`graphify-out/graph.json`) or `grep`, and query 2-tier memory (`kobean memory index --scope <s >` -> `list`).
2. Verify write isolation (`freeze -> forbidden -> writes`) via `kobean role verify <role>` and flag collateral Karpathy Surgical-Diff churn (untouched reformatting/imports).

### 2. Run Automated Security, AgentShield & Supply-Chain Scanners First
1. **Secrets & AgentShield Gate:** Run `betterleaks dir . -v` **and** `kobean shield` (`SHIELD-INJ/EXEC/SEC-*` across MCP configs, rules, skills, and memory). If rules or skills changed, also run `kobean budget`.
2. **Supply-Chain Gate (if manifests/lockfiles changed):** Run `osv-scanner scan .` (or `npm audit --omit=dev` / `uv pip check`); flag any new package replaceable by `< 20` lines of stdlib code.
3. **Static Analysis & `fp-check`:** Audit changed code against `references/checklists/owasp.md` (IDOR, fail-open defaults, unvalidated inputs, missing timeouts, CI injection). Confirm a real source-to-sink path before reporting any `CRITICAL`/`HIGH` security issue (using full explicit prose per ASD-STE100 Safety Override).

### 3. Two-Stage Code Review (`reviewer` Role)
- **Stage 1 — Spec & Contract Compliance:** Verify every scenario in `spec.md`, `plan.md`, and `threats.md` without drift.
- **Stage 2 — Code Quality & Ponytail Economy:** Cut dead code, single-use abstractions, and unnecessary wrappers; verify trust-boundary error handling and branch coverage.

### 4. Conditional UI, Perf & Atlas Audits
- If frontend/UI files changed: run `kobean ui check` (exit `0` required; `--strict` for release polish) and verify `references/checklists/wcag.md` + `references/checklists/perf-budgets.md` via `chrome-devtools-mcp`.
- If `docs/atlas/` exists: run `kobean atlas check` to detect broken `file:start-end` citations or stale pages.

### 5. QA Verification & Optional 2nd-Model Cross-Review
- **QA Gate (`qa` Role — Mandatory):** Run targeted quiet test commands (`vitest`, `node --test`, `playwright`, `pytest`) **in this turn** and map each `spec.md` scenario to its passing test.
- **Optional 2nd-Model Cross-Review (`gstack`):** When a secondary model CLI (`codex` or `claude`) is authenticated locally and user policy permits local cross-review, run an independent diff review pass and record `verified:<model>` for `kobean pr-receipt --second-model`; otherwise default cleanly to `skipped-single-host` without blocking.

### 6. Review-Fix Circuit Breaker (`2` Cycles Max) & Memory Hit/Mine
- **Warm Reuse:** Message the existing warm build subagent via `send_message` instead of spawning a cold replacement; skip re-auditing unchanged upstream waves whose `input_hash` matches.
- **Ping-Pong Cap (`2` cycles):** If `reviewer`/`security`/`a11y-auditor` and the build role fail to resolve a finding after **2 review-fix rounds**, **halt automatic retries** and escalate a crisp 2-option trade-off to `escalates_to` (`architect` or **User**).
- **Memory Reinforcement & Mining:** Run `kobean memory hit <MEM-ID>` when an existing rule catches a defect; optionally run `kobean memory mine <log>` on repeated test/review failures and ask 1-line user confirmation before `kobean memory add`.

## Output Format (Gate Report)

```markdown
## Review & Verification Gate: `PASS` | `BLOCK`

| Gate | Verdict | Summary |
| :--- | :--- | :--- |
| Spec & Surgical Diff (`reviewer`) | PASS/BLOCK | ... |
| Code Economy (`ponytail`) | PASS/WARN | ... |
| Secrets, AppSec & Shield (`security`) | PASS/BLOCK | `betterleaks`: 0; `kobean shield`: 0 critical/high |
| Supply Chain (`supply-chain`) | PASS/BLOCK | ... |
| UI, A11y & Perf (`ui check`/`a11y`/`perf`) | PASS/N/A | ... |
| Test Suite (`qa`) | PASS/BLOCK | `<exact test command & result>` |
| 2nd-Model Cross-Review | INFO | `verified:<model>` or `skipped-single-host` |

### Findings (Sorted by Severity: CRITICAL -> HIGH -> MEDIUM -> LOW)
1. **[SEVERITY] `path/to/file.ts:123`** — <problem> -> <minimal fix>
```

> **Hard Rule:** Any `CRITICAL` or `HIGH` finding, any `betterleaks` or `kobean shield` hit, any `kobean ui check` / `kobean budget` error, or any failing test sets the verdict to **`BLOCK`**.

> **Next Compass:** Run `kb-ship` or `kb-git` to prepare the PR/release · *Alt:* Fix `BLOCK` findings and re-run `kb-review` (max 2 cycles before escalating).
