# KobeanSkills — Core Doctrine Fast-Path (`<= 600` Tokens)

Always-on binding invariants for `Tier A / B` turns. Read full `.kobean/doctrine.md` lazily only for `Tier C: Deep`, `kb-ui`, or `kb-atlas`.

1. **Authority:** User > `.kobean/constitution.md` > `doctrine.md` > `roles/<role>.yaml` > `skills/kb-*/SKILL.md` > `references/**`.
2. **3-Tier Token Budget:**
   - **Tier A `Micro` (`<= 20` lines, 1 file):** Inline; skip `spec.md`/`plan.md`.
   - **Tier B `Standard` (`1–3` files, 1 role):** Load 1 role + 1 ref + `kobean memory index --scope <s>`.
   - **Tier C `Deep` (multi-file / auth / DB):** GSD Waves + fresh contexts + 8-field `# <kobean-handoff v="2">` (`input_hash`).
3. **Ponytail & Karpathy Surgical-Diff:** Reuse repo helpers -> stdlib -> installed deps. Touch ONLY lines tied to the request/Bead. Never reformat neighbors. Delete only self-created orphans. Never cut boundary validation, security, a11y, or data-loss guards.
4. **Fail-Closed Boundaries:** `kobean hook pre-tool` & `kobean role verify <role>` enforce `freeze -> forbidden -> writes` (plus secret/self-mod blocks). Never bypass frozen paths or edit `.kobean/bin/**` or `.claude/settings.json`.
5. **Circuit Breakers & Handoff:** Cap test retries at `3` (`max_retries: 3`) and review-fix ping-pong at `2` cycles; then emit `status: "ESCALATE"` with evidence. Pass `input_hash` to skip unchanged audits.
6. **KV-Cache & Quiet Exec:** Keep `Tools + AGENTS.md + CONTEXT.md` byte-identical at byte 0; inject role contracts & matching memory rules at the prompt tail. Run noisy commands via `kobean exec -- <cmd>` (redacted `0700` log tee, `<= 25` lines returned).
7. **ASD-STE100 Voice:** Answer first (`<= 20` words/sentence), exact `glossary:` nouns, zero tool chatter, verbatim paths/code. **Safety Override:** Full explicit prose mandatory for security, destructive risks, and clarifications. End human turns with `> **Next Compass:** ...`.
