---
name: kb-plan
description: >-
  Architecture planning, API/DB contract design, and Beads task graph creation.
  Produces Dual-Layer Persona + Machine Schema specs/NNN-<slug>/plan.md,
  contracts, data-model.md, and actionable .beads/ issues via bd.
---

# `kb-plan` — Dual-Layer Architecture, Contracts & Beads Task Graph

Distilled from **GitHub Spec-Kit** (`plan`, `tasks`, `analyze`), **Superpowers** (`writing-plans`), **Beads** (`bd` issue graph), **Addy Osmani** (`api-and-interface-design`, `documentation-and-adrs`), and **Supabase** (`postgres-best-practices`).

## Active Roles Loaded by This Skill
- [`~/.kobean/roles/architect.yaml`](../../roles/architect.yaml) *(primary)*
- [`~/.kobean/roles/api-designer.yaml`](../../roles/api-designer.yaml) *(when API routes or shared schemas change)*
- [`~/.kobean/roles/data-engineer.yaml`](../../roles/data-engineer.yaml) *(when database tables, indexes, or migrations change)*

---

## Procedure

### 1. Load Context, Persona & Spec
1. Read `.kobean/project.yaml` (`persona`, `stack`, `role_overrides`), `specs/NNN-<slug>/spec.md` (Layer 2 YAML header + scenarios), `threats.md` (if present), `.kobean/constitution.md`, and `CONTEXT.md` / `graphify-out/GRAPH_REPORT.md`.
2. Load only the matching stack reference(s) from `.kobean/references/stacks/` and scoped memory (`kobean memory list --scope api` / `db` / `build`).

### 2. Design Contracts & Data Model First
- **API Contract (`api-designer`):** If client-server boundaries are touched, update or create `contracts/openapi.yaml` or shared Zod schemas in `packages/contracts/` *before* planning implementation tasks.
- **Data Model (`data-engineer`):** If persistence is touched, read `postgres-drizzle.md` and write `specs/NNN-<slug>/data-model.md` specifying tables, column types (`text`, `timestamptz`, `numeric`), foreign key indexes, and partial/GIN indexes.
- **ADRs:** For hard-to-reverse architectural choices, write `docs/adr/ADR-NNN-<slug>.md` using `templates/adr.md`.

### 3. Write Dual-Layer `specs/NNN-<slug>/plan.md`
Use `templates/plan.md` (from `.kobean/` or `~/.kobean/`) and emit **both layers**:
1. **Machine Contract Header (Layer 2 Top Block):** Structured YAML (`plan_id`, `spec_id`, `status`, `workstreams`, `roles_active`, `exit_gates`) so build subagents read their exact slice without noise.
2. **Layer 1 — Persona-Calibrated Summary (Max 12–15 Lines):** Calibrate prose and diagram (`<= 12–15` nodes) to `.kobean/project.yaml` `persona` (`auto` | `executive` | `designer` | `engineer`).
3. **Layer 2 — Execution & Test Contracts:**
   - List every file to create or modify and its 1-line responsibility.
   - Assign each workstream to a concrete build role (`data-engineer`, `backend`, `frontend`, `mobile`, `ml-engineer`, `devops`) with **strictly non-overlapping write paths** verifiable by `kobean role verify <role>`.
   - Specify the exact failing test files and assertions each task must write first (Red phase).

### 4. Cross-Artifact Consistency Check (`speckit.analyze`)
Verify before creating tasks:
1. Every **Given/When/Then** scenario in `spec.md` maps to at least one planned component and test.
2. Every mitigation in `threats.md` maps to a concrete task and test.
3. No speculative features outside `spec.md` crept into `plan.md`.

### 5. Populate the Beads Task Graph (`.beads/` — Single Source of Truth)
> **Hard Rule:** Never create `tasks.md` or `progress.md`. Task state lives **only** in `.beads/`.

1. Initialize Beads if `.beads/` does not exist (`bd init`).
2. Break the plan into bite-sized tasks (2–10 minutes each) and create them via `bd`:
   ```bash
   bd create "Data: <task title> [role:data-engineer] [spec:NNN]" -t task -p 1
   bd create "Backend: <task title> [role:backend] [spec:NNN]" -t task -p 1
   bd create "Frontend: <task title> [role:frontend] [spec:NNN]" -t task -p 2
   ```
3. Wire dependencies (`bd dep add <parent-blocker-id> <child-dependent-id>`) and verify the ready queue (`bd ready --json`).

## Verification & Handoff
Show the user the created `plan.md` link and `bd ready` queue, then proceed to [`kb-build`](../kb-build/SKILL.md).

> **Next Compass:** Run `kb-build` to execute ready Beads tasks · *Alt:* Review `plan.md` contracts or adjust role ownership first.
