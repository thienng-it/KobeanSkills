# Phase 3 Playbook: Dual-Layer Personas, 3-Tier Token Economy & Self-Learning (`memory.yaml`)

```yaml
phase: 3
depends_on: [1, 2]
roles_active: ["architect", "backend"]
estimated_tasks: 5
target_files:
  create:
    - "templates/memory.yaml"
    - "tests/memory-and-mcp.test.js"
  modify:
    - "doctrine.md"
    - "rules/AGENTS.md"
    - "templates/spec.md"
    - "templates/plan.md"
    - "skills/kb-router/SKILL.md"
    - "skills/kb-spec/SKILL.md"
    - "skills/kb-plan/SKILL.md"
    - "skills/kb-build/SKILL.md"
    - "skills/kb-atlas/SKILL.md"
    - "skills/kb-debug/SKILL.md"
    - "skills/kb-review/SKILL.md"
    - "skills/kb-ship/SKILL.md"
    - "bin/kobean.js"
```

---

## Goal (Plain Summary)
Make every agent turn faster, cheaper, and clearer: enforce the **3-Tier Token Budget** (`Micro` / `Standard` / `Deep`), emit **Dual-Layer Artifacts** (Persona-calibrated human summary + dense YAML/schema AI contract), standardize the **1-line Next-Action Compass**, and ship bounded scoped self-learning (`.kobean/memory.yaml` + `kobean memory`).

---

## Step-by-Step Execution Checklist

### Step 3.1 — Create `templates/memory.yaml` & Upgrade `templates/{spec,plan}.md`
1. Create `templates/memory.yaml` (`schema_version: 1`, `max_entries: 30`, `entries: []`).
2. Upgrade `templates/spec.md` and `templates/plan.md` to the **Dual-Layer Format**:
   - Top YAML Machine Contract block (`spec_id`, `status`, `mode`, `owners`, `scenarios`).
   - **Layer 1: Human Business Summary** (calibrated to `project.yaml` `persona`: `auto | executive | designer | engineer` + `<= 12`-node Mermaid flow).
   - **Layer 2: Technical Scenarios, Deltas & Edge Cases**.

### Step 3.2 — Write Failing Memory CLI Tests First (Red Phase)
Create `tests/memory-and-mcp.test.js`:
- `kobean memory add --scope ui --trigger "Modals" --rule "Use native <dialog>."` creates `MEM-001` in `.kobean/memory.yaml`.
- Re-adding identical `scope + trigger` increments `hits: 2` instead of creating a duplicate entry.
- `kobean memory list --scope ui --json` returns only `global` + `ui` entries (excluding `db`/`ci`).
- Adding a 31st distinct entry fails with exit `1` and clear message instructing `kobean memory compact`.
- `kobean memory compact --json` deduplicates entries and flags `hits >= 5` as promotion candidates for `.kobean/constitution.md`.

### Step 3.3 — Implement `kobean memory` in `bin/kobean.js` (Green Phase)
Implement `runMemory(subAction, args)` supporting `list`, `add`, `remove`, and `compact` with `--scope`, `--dry-run`, and `--json` flags per `contracts/cli-commands.md` §5.

### Step 3.4 — Upgrade `doctrine.md`, `rules/AGENTS.md` & Entry Skills (`kb-*`)
1. **`doctrine.md`:**
   - Update Section 2 (Single Owner Per Concern) to include `DESIGN.md` (visual tokens), `.kobean/project.yaml` (stack & role overlay), and `.kobean/memory.yaml` (bounded scoped learnings).
   - Add Section 5.4 (Escalation Tree, Circuit-Breaker Caps & 7-Field Compact YAML Handoff Packet).
   - Add Section 7 (3-Tier Context & Token Budget Matrix + Persona-Adaptive Dual-Layer Artifact Standard + Safe Self-Learning Protocol).
2. **`rules/AGENTS.md`:** Keep ultra-compact (`<= 30` lines so always-on system prompt overhead stays minimal!) while adding 1-line rules for 3-Tier Token Budgeting, `DESIGN.md`, `kobean role verify` / `ui check`, and scoped `.kobean/memory.yaml`.
3. **`skills/kb-*/SKILL.md`:**
   - `kb-router`: Classify `Budget Tier (Micro | Standard | Deep)` + read `.kobean/project.yaml` (`persona`) + end every turn with **Next-Action Compass**.
   - `kb-spec`, `kb-plan`, `kb-atlas`: Emit Dual-Layer Persona + Machine Schema artifacts.
   - `kb-build`: Enforce `kobean role verify <role>`, load only matching `memory_scopes`, return 7-field YAML handoff packet.
   - `kb-debug`, `kb-review`: Propose or capture high-signal root-cause lessons to `.kobean/memory.yaml` (`kobean memory add`) and enforce the 2-cycle review-fix / 3-retry circuit breaker.
   - Ensure every `SKILL.md` frontmatter `description` stays strictly `< 350` characters (`scripts/lint.sh` budget).

### Phase 3 Exit Gate
```bash
node --test tests/memory-and-mcp.test.js
./scripts/lint.sh
```
