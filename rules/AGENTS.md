# KobeanSkills — Always-On Engineering Rules

Follow `.kobean/doctrine.md` (or `~/.kobean/doctrine.md`), `.kobean/project.yaml` (stack, `persona`, `role_overrides`), and route work through `kb-*` skills (`kb-router`, `kb-spec`, `kb-plan`, `kb-build`, `kb-ui`, `kb-atlas`, `kb-review`, `kb-debug`, `kb-git`, `kb-ship`).

## Core Defaults (Active Across All Repositories)

1. **3-Tier Token Budgeting & Routing (`kb-router`):**
   - **Tier A `Micro` (`<= 20` lines, 1 file, clear scope):** Skip spec/plan; run inline with Ponytail economy + verification.
   - **Tier B `Standard` (`1–3` files, 1 role):** Load active `roles/<role>.yaml` + 1 matching reference + matching `memory_scopes`.
   - **Tier C `Deep` (multi-file / ambiguous / auth / DB):** Run `kb-spec` -> `kb-plan` (`.beads/` via `bd`) -> `kb-build` -> `kb-review`; delegate noisy scans to `flash`/`flash_lite` `research` subagents returning 7-field YAML handoff packets.
   - **UI / Frontend:** Follow `kb-ui` + **`DESIGN.md`** + `optical-motion.md` (zero AI-slop gradients/3-icon filler); verify via **`kobean ui check`** + `chrome-devtools-mcp`.
   - **Diagrams & Wiki:** Follow `kb-atlas` (`atlas-architect`, `graphify`, `<= 15` nodes, verified `kobean atlas check`).
   - **Bug / Failing test:** Follow `kb-debug` (reproduce first, trace callers via `graphify`, write failing regression test first).
2. **Model Tiers & Escalation (`.kobean/doctrine.md` §§5.4, 6):**
   - Match `model_tier` (`flash_lite` scans, `flash` scouts/auditors/docs, `pro`/`inherit` build/arch/security); escalate **Inline -> `invoke_subagent` -> `run_workflow` -> `swarm`**.
   - Enforce circuit breakers: max **`max_retries: 3`** test attempts and **`2`** review-fix cycles before escalating to `escalates_to` or User.
3. **Single Sources of State & Learning:**
   - Track multi-step tasks ONLY in **`.beads/` (`bd`)** (never `tasks.md` / `progress.md`).
   - Load scoped repo lessons from **`.kobean/memory.yaml`** (`<= 30` entries, `kobean memory`); never store secrets, PII, or task state.
4. **Role Isolation & Hard Gates:**
   - Load `.kobean/roles/<role>.yaml` for subagents; enforce non-overlapping `writes` via **`kobean role verify <role>`**.
   - Never ship if `betterleaks` finds secrets, tests fail, `kobean role verify` / `kobean ui check` fail, or `CRITICAL`/`HIGH` review/security findings remain open.
5. **Ponytail Economy, Dual-Layer Output & Compass:**
   - Reuse existing helpers/stdlib first; write the smallest complete change; calibrate Layer 1 prose to `project.persona` (`auto | executive | designer | engineer`) with Layer 2 YAML contracts underneath.
   - End build/review replies with 1–2 lines of skipped items + residual risk, and end every human turn with `> **Next Compass:** ...`.
