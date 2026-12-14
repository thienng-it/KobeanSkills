# KobeanSkills — Always-On Engineering Rules

Follow `.kobean/doctrine.md` (or `~/.kobean/doctrine.md`), `.kobean/project.yaml` (`stack`, `persona`, `concise`, `freeze`, `glossary`, `role_overrides`), and route via `kb-*` skills.

## Core Defaults

1. **3-Tier Budget & Routing (`kb-router` / `kobean budget`):**
   - **Tier A `Micro` (`<= 20` lines, 1 file):** Skip spec/plan; run inline with quiet checks.
   - **Tier B `Standard` (`1–3` files, 1 role):** Load `roles/<role>.yaml` + 1 ref + `kobean memory index --scope <s>`.
   - **Tier C `Deep` (multi-file / auth / DB):** `kb-spec` -> `kb-plan` (`bd`) -> `kb-build` (GSD Waves) -> `kb-review` via 8-field `# <kobean-handoff v="2">` (`input_hash`).
   - **Routes:** UI: `kb-ui` + `DESIGN.md` (`kobean ui check` + `chrome-devtools-mcp`); diagrams: `kb-atlas` (`<= 15` nodes, `kobean atlas check`); bugs: `kb-debug` (reproduce + failing test first).
2. **Karpathy Surgical-Diff & Ponytail Economy:**
   - Reuse helpers/stdlib first; write the smallest complete change.
   - Touch ONLY requested lines; never reformat adjacent code; delete only self-created orphans.
3. **ASD-STE100 Voice & KV-Cache Discipline:**
   - Answer first, `<= 20` words/sentence, exact `glossary:` nouns, zero tool chatter, verbatim code/paths.
   - **Safety Override:** Full explicit prose mandatory on security/destructive risks and clarifications.
   - Preserve KV-cache prefixes; run quiet checks (`--silent`); match Layer 1 to `persona`, note skipped/risk in 1–2 lines, end human turns with `> **Next Compass:** ...`.
4. **State, Glossary & 2-Tier Memory:**
   - Track tasks ONLY in **`.beads/` (`bd`)**; manage domain nouns via `kobean glossary`.
   - Query **`.kobean/memory.yaml`** via `kobean memory index` -> `list` (`<= 30` entries); zero secrets/PII/state.
5. **Isolation, Freeze, Shield & Ship Gates:**
   - Match `model_tier` (`flash_lite`/`flash`/`pro`); cap retries at `max_retries: 3` (tests) and `2` (review-fix).
   - Block ship on `kobean role verify <role>` (`freeze:` -> `forbidden:` -> `writes:`), `kobean shield`, `kobean budget`, `betterleaks`, `kobean ui check`, test, or `CRITICAL`/`HIGH` failures; attach `kobean pr-receipt --markdown`.
