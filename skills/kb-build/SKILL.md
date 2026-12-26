---
name: kb-build
description: >-
  Subagent-driven TDD and Karpathy Surgical-Diff execution with 2-tier memory
  index, freeze-aware kobean role verify guards, circuit breakers, and 8-field
  SHA-256 handoff packets across all build roles.
---

# `kb-build` — TDD Execution, Role Boundary Guard & Ponytail Build Loop

Distilled from **Superpowers** (`subagent-driven-development`, `test-driven-development`, `dispatching-parallel-agents`), **Ponytail** (`full` minimal-change mode, `audit`, `debt`), and official stack skills (**Vercel**, **Supabase**, **Expo**, **Callstack**, **Hugging Face**).

## Active Roles Loaded by This Skill
- [`~/.kobean/roles/data-engineer.yaml`](../../roles/data-engineer.yaml) (`migrations/**`, `src/db/**`)
- [`~/.kobean/roles/backend.yaml`](../../roles/backend.yaml) (`src/server/**`, `tests/server/**`)
- [`~/.kobean/roles/frontend.yaml`](../../roles/frontend.yaml) (`src/web/**`, `src/components/**`, `src/App.tsx`, `app/**`)
- [`~/.kobean/roles/content-architect.yaml`](../../roles/content-architect.yaml) (`src/data/**`, `src/content/**`, `src/test/data.test.ts`)
- [`~/.kobean/roles/mobile.yaml`](../../roles/mobile.yaml) (`src/mobile/**`, `apps/mobile/**`)
- [`~/.kobean/roles/ml-engineer.yaml`](../../roles/ml-engineer.yaml) (`src/ml/**`, `evals/**`)
- [`~/.kobean/roles/devops.yaml`](../../roles/devops.yaml) (`.github/**`, `Dockerfile*`, `infra/**`)
- [`~/.kobean/roles/refactorer.yaml`](../../roles/refactorer.yaml) (`DEBT.md`, behavior-preserving simplification)

---

## Procedure

### 1. Fetch Ready Work from Beads
1. If `.beads/` exists in the project, query unblocked work (`bd ready --json`).
2. Claim the target issue(s) before editing any files (`bd update <id> --claim`).

### 2. Load Role Contract, Glossary, 2-Tier Memory & Wave Topology
1. Read `.kobean/roles/<role>.yaml` (or `~/.kobean/roles/<role>.yaml`) and `.kobean/project.yaml` (`freeze`, `glossary`, `role_overrides`), noting `writes`, `forbidden`, `escalates_to`, `max_retries`, `memory_scopes`, and `references`. Use exact `glossary:` domain nouns in code identifiers.
2. **2-Tier Scoped Memory Injection (Mandatory):** If `.kobean/memory.yaml` exists, run `kobean memory index --scope <role-scope>` first (~10t/entry); load full rules via `kobean memory list --scope <role-scope>` only when triggers match, and call `kobean memory hit <MEM-ID>` when a rule prevents a bug.
3. **Layer-2-Only Reads:** Parse the top YAML Machine Contract block + assigned scenario/files from `spec.md` and `plan.md` rather than re-summarizing Layer 1 prose.
4. **Parallel Non-Overlapping & GSD Wave Dispatch:** When multiple independent tasks with disjoint `writes` globs are ready:
   - 2–3 tasks: dispatch parallel subagents (`invoke_subagent(TypeName="self", Role="<Role Title>", Model="pro", ...)`).
   - `N >= 3` slices or `Tier C: Deep` waves: execute topological **GSD Waves** (spawning fresh subagents per wave when orchestrator context exceeds ~50%, or `run_workflow` for fan-out/fan-in).

### 3. Enforce Red-Green-Refactor TDD, Surgical Diffs & Circuit-Breaker Caps
1. **RED:** Write a small automated test reproducing the required behavior and run a quiet/targeted test command via `kobean exec -- <test-cmd>` (redacted `0700` log tee, `<= 25` lines) to watch it fail.
2. **GREEN (Ponytail Full Mode + Karpathy Surgical-Diff Law):**
   - Think before coding; reuse existing helpers -> stdlib -> installed packages; write the **smallest complete change** with zero speculative abstractions.
   - **Surgical Diffs Only:** Every changed line in `git diff` MUST trace to the active Bead. Never reformat adjacent lines, reorder untouched imports, or alter unrelated comments; delete only orphans created *by your own edit*.
3. **REFACTOR:** Clean up self-introduced duplication while keeping tests green.
4. **Circuit-Breaker & Freeze/Boundary Rules:**
   - **Test Failure Cap (`max_retries: 3`):** If tests stay red after 3 distinct hypotheses/edits, **stop editing immediately**, emit `status: "ESCALATE"`, and hand root-cause evidence to `escalates_to`.
   - **Freeze & Cross-Boundary Discovery:** Never patch any file matching `project.yaml` `freeze:` globs or role `forbidden:` globs. Emit `status: "BLOCKED"` and request the owning role or User unlock.

### 4. Boundary Verification Gate (`kobean role verify`) & Close Bead
1. Run the relevant targeted test suite and linter to confirm green execution.
2. **Mandatory Write-Boundary Guard (`freeze -> forbidden -> writes`):** Before closing any Bead or returning a handoff, run:
   ```bash
   kobean role verify <role>
   ```
   Fix or revert any `FREEZE_VIOLATION`, `FORBIDDEN_VIOLATION`, or `OUTSIDE_WRITES` edit until exit `0`. If UI files changed, also run `kobean ui check`.
3. Close the claimed Bead (`bd close <id> --reason "Implemented <summary>; tests passing; role verify 0"`).

## Required Output: 8-Field Anti-Injection Handoff Packet + Ponytail Footer

Return this exact fenced 8-field packet (required for all subagent handoffs and wave rollups; `input_hash` lets unchanged upstream waves skip redundant downstream read-only audits):

```yaml
# <kobean-handoff v="2">
status: "DONE"                            # DONE | BLOCKED | ESCALATE
role: "<role-name>"
bead: "<bd-id or inline>"
input_hash: "sha256:<hex>"                # SHA-256(spec_id + bead + sorted(target_files + upstream_hashes))
files_touched: ["path/to/file.ts"]
verification:
  role_verify: "PASS"
  tests: "PASS (N/N)"
  gates: []
next_role: "<next role, escalates_to target, or reviewer>"
skipped_and_risk: "<1-line intentionally skipped items + residual risk>"
learned_candidate: ""                     # Optional 1-line rule proposal for `kobean memory add`
# </kobean-handoff>
```

End with 1–2 Ponytail lines (**Skipped / Cut** + **Residual Risk**) and the **Next-Action Compass**:

> **Next Compass:** Run `kb-review` to verify diff, security, and tests · *Alt:* Claim the next ready task via `bd ready --json`.
