# ADR-003: Upgrade-Safe `.kobean/project.yaml` Overlay & Bounded Scoped Memory

- **Status:** `Accepted`
- **Date:** `2026-11-30`

## Context
In v0.2, repository-specific paths leaked directly into core role YAMLs (`src/test/audio.test.ts`), `kobean init` overwrote engine files without profiling the target stack, and naive "append-everything to `CLAUDE.md`" self-learning patterns in other agent tools bloat context windows with hundreds of stale, conflicting rules.

## Options Considered
1. **Option A (Chosen — Immutable Engine + `.kobean/project.yaml` Overlay + Bounded `.kobean/memory.yaml`):** Keep core `.kobean/{skills,roles,references,doctrine.md}` pure and cleanly upgradable while storing auto-detected stack, `persona`, and role glob overrides in `.kobean/project.yaml` and capping learned repo rules at `<= 30` scope-tagged entries (`global`, `ui`, `api`, `db`, `auth`, `test`, `build`, `ci`) in `.kobean/memory.yaml`.
2. **Option B (Append Learnings Directly to `AGENTS.md` / `CLAUDE.md`):** Simple file append. Rejected because every turn loads every rule regardless of role, causing severe token bloat and rule contradictions after a few weeks.
3. **Option C (SQLite / Vector Embeddings for Agent Memory):** Local database per repo. Rejected under Ponytail economy because binary/embedding stores create git merge conflicts and opaque behavior for < 30 project invariants.

## Decision
We chose **Option A** because human-readable, git-diffable YAML files with a strict 30-rule cap and per-role scope filtering deliver fast project adaptation, zero context bloat, and 100% upgrade safety.

## Consequences
- **Positive:** `kobean init --upgrade` safely updates skills and roles without touching project config or learned rules; `frontend` never pays token cost for `db` memory entries.
- **Negative / Trade-offs:** Requires a `kobean memory compact` command to deduplicate rules and promote permanent invariants to `.kobean/constitution.md` when the 30-rule cap is reached.
