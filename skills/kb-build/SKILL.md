---
name: kb-build
description: >-
  Subagent-driven TDD implementation and Ponytail minimal-change execution with
  scoped memory injection, kobean role verify boundary guards, circuit-breaker
  escalation, and 7-field YAML handoff packets across all build roles.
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

### 2. Load Role Contract, Scoped Memory & Select Orchestration
1. Read `.kobean/roles/<role>.yaml` (or `~/.kobean/roles/<role>.yaml`), noting `writes`, `forbidden`, `escalates_to`, `max_retries`, `memory_scopes`, and `references`.
2. **Scoped Memory Injection (Mandatory):** If `.kobean/memory.yaml` exists, load **only** entries matching the role's `memory_scopes` (e.g., `kobean memory list --scope ui` for `frontend`, `--scope api` / `db` for `backend`). Never inject unrelated scopes.
3. **Layer-2-Only Reads:** Parse the top YAML Machine Contract block + assigned scenario/files from `spec.md` and `plan.md` rather than re-summarizing Layer 1 prose.
4. **Parallel Non-Overlapping Dispatch:** When multiple independent tasks with disjoint `writes` globs are ready:
   - 2–3 tasks: dispatch parallel subagents (`invoke_subagent(TypeName="self", Role="<Role Title>", Model="pro", ...)`).
   - `N >= 3` homogeneous or staged slices: use `run_workflow` for parallel fan-out/fan-in.

### 3. Enforce Red-Green-Refactor TDD & Circuit-Breaker Caps
1. **RED:** Write a small automated test reproducing the required behavior and run it to watch it fail.
2. **GREEN (Ponytail Full Mode):** Write the **smallest complete change** that makes the test pass. Reuse existing helpers -> stdlib -> installed packages; zero speculative abstractions; update all affected callers/types/fixtures.
3. **REFACTOR:** Clean up duplication while keeping all tests green.
4. **Circuit-Breaker & Cross-Boundary Rules:**
   - **Test Failure Cap (`max_retries: 3`):** If tests remain red after 3 distinct hypotheses/edits, **stop editing immediately**, emit `status: "ESCALATE"`, and hand off root-cause evidence to `escalates_to`.
   - **Cross-Boundary Discovery:** Never patch a file inside `forbidden` globs (e.g., `frontend` discovering a bug in `src/server/**`). Emit `status: "BLOCKED"` (or complete the mocked boundary) and request the owning role.

### 4. Boundary Verification Gate (`kobean role verify`) & Close Bead
1. Run the relevant test suite and linter to confirm green execution.
2. **Mandatory Write-Boundary Guard:** Before closing any Bead or returning a handoff, run:
   ```bash
   kobean role verify <role>
   ```
   Fix or revert any out-of-bounds edit until exit `0`. If UI files changed, also run `kobean ui check`.
3. Close the claimed Bead (`bd close <id> --reason "Implemented <summary>; tests passing; role verify 0"`).

## Required Output: 7-Field Compact YAML Handoff Packet + Ponytail Footer

Return this exact 7-field packet (required for all subagent handoffs and orchestrator rollups):

```yaml
role: "<role-name>"
bead_id: "<bd-id or inline>"
status: "DONE | BLOCKED | ESCALATE"
files_changed: ["path/to/file.ts"]
tests_run: ["<command>: PASS (N/N)", "kobean role verify <role>: exit 0"]
learned_candidate: "<optional single-line repo rule or null>"
escalate_or_next: "<next role, escalates_to target, or kb-review>"
```

End with 1–2 Ponytail lines (**Skipped / Cut** + **Residual Risk**) and the **Next-Action Compass**:

> **Next Compass:** Run `kb-review` to verify diff, security, and tests · *Alt:* Claim the next ready task via `bd ready --json`.
