# Master Technical Implementation Plan: KobeanSkills v0.3

```yaml
# === AI MACHINE CONTRACT (LAYER 2 HEADER) ===
plan_id: "specs/001-kobean-org-v2/plan.md"
spec_ref: "specs/001-kobean-org-v2/spec.md"
data_model_ref: "specs/001-kobean-org-v2/data-model.md"
contracts_ref:
  - "specs/001-kobean-org-v2/contracts/cli-commands.md"
  - "specs/001-kobean-org-v2/contracts/agent-protocols.md"
adrs:
  - "docs/adr/ADR-001-dual-layer-persona-and-ai-contracts.md"
  - "docs/adr/ADR-002-design-md-and-minimalist-ui-gates.md"
  - "docs/adr/ADR-003-bounded-scoped-project-memory.md"
execution_phases:
  - phase: 1
    slug: "org-foundation"
    playbook: "specs/001-kobean-org-v2/playbooks/phase-1-org-foundation.md"
  - phase: 2
    slug: "minimalist-ui-ux"
    playbook: "specs/001-kobean-org-v2/playbooks/phase-2-minimalist-ui-ux.md"
  - phase: 3
    slug: "adaptive-intelligence"
    playbook: "specs/001-kobean-org-v2/playbooks/phase-3-adaptive-intelligence.md"
  - phase: 4
    slug: "evals-and-release"
    playbook: "specs/001-kobean-org-v2/playbooks/phase-4-evals-and-release.md"
```

---

## Human Summary (Layer 1 — Phased Rollout Blueprint)

To upgrade KobeanSkills cleanly without breaking existing repositories or adding npm bloat, execution splits into **4 sequential, independently testable phases**:
- **Phase 1 (Org Foundation):** Clean leaked paths out of `roles/*.yaml`, add escalation/retry fields, add `.kobean/project.yaml` auto-detection to `kobean init`, and ship `kobean role verify` + `kobean status`.
- **Phase 2 (Minimalist UI/UX System):** Ship `templates/DESIGN.md`, `references/design/optical-motion.md` (~30 optical/motion laws), 4 `Design & UI` MCP presets (`figma-context`, `agentation`, `shadcn`, `21st-dev`), `kb-ui` v2, and `kobean ui check`.
- **Phase 3 (Adaptive Intelligence & Token Economy):** Wire Dual-Layer Persona outputs (`auto`, `executive`, `designer`, `engineer`), 3-Tier Token Budgeting, Compact YAML Handoff packets, Next-Action Compass, and `.kobean/memory.yaml` (`kobean memory`).
- **Phase 4 (Verification Harness & v0.3 Release):** Build the zero-dependency `node --test` suite (`tests/`), upgrade `scripts/lint.sh` with real glob-overlap math, update docs (`README.md`, `GUIDE.md`, `SOURCES.md`, `DOGFOOD.md`), and tag `v0.3.0`.

```mermaid
flowchart LR
  P1["Phase 1: Org Core & role verify"] --> P2["Phase 2: DESIGN.md, UI Craft & ui check"]
  P2 --> P3["Phase 3: Personas, Token Tiers & memory.yaml"]
  P3 --> P4["Phase 4: node --test Suite & v0.3 Ship"]
```

---

## 1. Codebase Context & Blast Radius Inventory

### Existing Helpers & Architecture Reused (Ponytail Economy)
- `bin/kobean.js` (`2,037` lines, CommonJS Node stdlib): Reuse `safeSymlink`, `syncMcpConfigs`, `MCP_PRESETS` registry pattern (`L19-L560`), `runInit` (`L781-L864`), and the `atlas` subcommand router pattern (`L1690-L1970`) as the exact template for `role`, `ui`, `memory`, and `status`.
- `scripts/lint.sh` (`136` lines, inline `python3` validator): Extend existing role-contract loop (`L55-L116`) rather than introducing a separate linter dependency.

### Files to Create (`12` files)
| File Path | Phase | 1-Line Responsibility |
| :--- | :---: | :--- |
| `templates/project.yaml` | 1 | Default `.kobean/project.yaml` template for auto-sensed stack, persona, and role overrides |
| `templates/DESIGN.md` | 2 | Portable minimalist visual identity & semantic token specification template |
| `references/design/optical-motion.md` | 2 | Progressive-disclosure optical alignment, concentric radii, elevation & restrained motion math |
| `references/checklists/ui-gates.md` | 2 | Objective accessibility & anti-slop ruleset backing `kobean ui check` |
| `templates/memory.yaml` | 3 | Bounded (`<= 30`), scope-tagged institutional project memory template |
| `templates/spec.md` *(v2 upgrade)* | 3 | Dual-Layer Persona + YAML AI Machine Contract specification template |
| `templates/plan.md` *(v2 upgrade)* | 3 | Dual-Layer Persona + YAML AI Machine Contract technical plan template |
| `tests/helpers.js` | 4 | Temp git-repo fixture builder and CLI runner for zero-dep `node:test` |
| `tests/init-and-status.test.js` | 4 | Tests stack auto-detection, upgrade file preservation, and `kobean status --json` |
| `tests/role-verify.test.js` | 4 | Tests `globToRegExp`, `writes`/`forbidden` enforcement, untracked files, and `project.yaml` overrides |
| `tests/ui-check.test.js` | 4 | Tests `UI-A11Y-*`, `UI-SLOP-*`, `DESIGN.md` color allowlisting, and `--strict` exit codes |
| `tests/memory-and-mcp.test.js` | 4 | Tests `memory add/list/remove/compact` 30-cap enforcement and 45-connector 4-agent MCP sync |

### Files to Modify (`38` files across logical batches)
| File / Glob | Phase | Exact Change Summary |
| :--- | :---: | :--- |
| `roles/*.yaml` (all 24 contracts) | 1 | Clean leaked paths in `frontend`/`content-architect`/`mobile`; add `DESIGN.md` to `ui-ux-designer`/`frontend`; add `escalates_to`, `max_retries`, `memory_scopes` |
| `bin/kobean.js` | 1, 2, 3 | Add `detectProjectProfile`, upgrade-safe `runInit`, `kobean status`, `kobean role verify`, 4 Design MCPs, `kobean ui check`, and `kobean memory` |
| `init.sh` & `setup.sh` | 1 | Delegate to `node bin/kobean.js init` when Node/Bun is available; preserve `.kobean/{project.yaml,memory.yaml,mcp.json,constitution.md}` in pure-bash fallback; fix stale header comments |
| `skills/kb-ui/SKILL.md` & `references/design/impeccable-taste.md` | 2 | Prioritize `DESIGN.md` (visual) + `PRODUCT.md` (voice), load `optical-motion.md`, reference Design MCPs + `react-grab`, require `kobean ui check` |
| `doctrine.md` & `rules/AGENTS.md` | 3 | Add Dual-Layer Persona Standard, 3-Tier Token Budget Matrix, Compact YAML Handoffs, Circuit-Breaker Escalation, and Scoped Memory injection |
| `skills/kb-{router,spec,plan,build,atlas,debug,review,ship}/SKILL.md` | 3 | Wire 3-tier context loading, Dual-Layer output, `kobean role verify`, `.kobean/memory.yaml` hooks, and mandatory 1-line Next-Action Compass |
| `scripts/lint.sh` & `package.json` | 4 | Validate v2 role keys (`escalates_to`, `max_retries`, `memory_scopes`), real glob overlap check (`fnmatch`/regex), new templates, and `"test": "node --test tests/*.test.js"` |
| `README.md`, `GUIDE.md`, `SOURCES.md`, `DOGFOOD.md` | 4 | Document v0.3 commands, 45 MCP presets, `DESIGN.md` workflow, Persona modes, and v0.3 dogfood entry |

---

## 2. Multi-Agent Parallel Write Ownership (Zero Collision Plan)

When executing this plan via `kb-build` (Level 2 `invoke_subagent` or Level 3 `run_workflow`), workers partition strictly along non-overlapping paths:

| Worker Slice | Assigned Role | Exclusive Write Paths |
| :--- | :--- | :--- |
| **Worker A (CLI & Tests)** | `backend` | `bin/kobean.js`, `init.sh`, `setup.sh`, `scripts/lint.sh`, `package.json`, `tests/**` |
| **Worker B (Roles & Templates)** | `architect` | `roles/*.yaml`, `templates/**`, `doctrine.md`, `rules/AGENTS.md` |
| **Worker C (UI Craft & Skills)** | `ui-ux-designer` / `frontend` | `references/design/**`, `references/checklists/ui-gates.md`, `skills/kb-*/SKILL.md` |
| **Worker D (Docs & Release)** | `tech-writer` | `README.md`, `GUIDE.md`, `SOURCES.md`, `DOGFOOD.md` *(runs after Workers A–C pass tests)* |

---

## 3. Cross-Artifact Consistency Matrix (`speckit.analyze`)

| `spec.md` Scenario | `data-model.md` / `contracts/` | `plan.md` Playbook | Red-Phase Failing Test File |
| :--- | :--- | :--- | :--- |
| **S1: Auto-Sense Init & Upgrade Safety** | `project.yaml` + `cli-commands.md` §1–2 | Phase 1 | `tests/init-and-status.test.js` |
| **S2: Dual-Layer Persona + AI Schema** | `ADR-001` + `agent-protocols.md` §2 | Phase 3 | `scripts/lint.sh` (template frontmatter check) |
| **S3: Role Governance & Escalation** | `Role v2` + `Handoff` + `cli-commands.md` §3 | Phase 1 & 3 | `tests/role-verify.test.js` |
| **S4: Minimalist UI/UX & `ui check`** | `DESIGN.md` + `ADR-002` + `cli-commands.md` §4, §6 | Phase 2 | `tests/ui-check.test.js` |
| **S5: 3-Tier Smart Token Budgeting** | `agent-protocols.md` §1 | Phase 3 | `scripts/lint.sh` (skill budget check) |
| **S6: Bounded Scoped Self-Learning** | `memory.yaml` + `ADR-003` + `cli-commands.md` §5 | Phase 3 | `tests/memory-and-mcp.test.js` |
| **S7: Zero-Dep Automated Test Suite** | All schemas & CLI JSON contracts | Phase 4 | `npm test && npm run lint` |

---

## 4. Verification Strategy & Hard Completion Gates

Every phase MUST follow **Red -> Green -> Refactor**:
1. **Red:** Write the `node:test` assertions in `tests/*.test.js` first and confirm they fail cleanly.
2. **Green:** Implement the smallest zero-dependency code/markdown changes to pass all assertions.
3. **Hard Ship Gates (Phase 4):**
   - `npm test` (`node --test tests/*.test.js`) -> `0` failures.
   - `npm run lint` (`./scripts/lint.sh`) -> `0` errors, `0` unsafe scripts in content dirs, `0` parallel build write-glob intersections.
   - `betterleaks dir .` -> `0` secrets detected.
   - Smoke test `node bin/kobean.js init /tmp/kobean-smoke` -> auto-generates `.kobean/project.yaml`, preserves files on `--upgrade`, passes `role verify` and `ui check`.

---

## 5. Risk Register & Rollback Plan

| Risk | Mitigation Built Into Plan | Rollback |
| :--- | :--- | :--- |
| Custom YAML parser edge cases in zero-dep `bin/kobean.js` | Restrict `.kobean/project.yaml` and `.kobean/memory.yaml` serializer/parser to deterministic flat/2-level YAML structures covered by unit tests (matching existing `roles/*.yaml` conventions). | `git revert` single phase commit; core skills remain pure Markdown. |
| False positives in `kobean ui check` | Only 4 objective errors fail default exit code (`missing alt`, `outline-none` without focus replacement, broken static asset path, explicit banned placeholder text); aesthetic checks remain warnings unless `--strict` and honor `DESIGN.md` tokens + `kobean-ignore`. | Pass without `--strict` or add token to `DESIGN.md`. |
| `init.sh` run on machine without Node.js | Keep POSIX bash fallback in `init.sh` that guards existing `.kobean/{project.yaml,memory.yaml,mcp.json,constitution.md}` with `[ ! -f ... ]` before copying templates. | Zero runtime failure on Python/Go/Rust-only hosts. |
