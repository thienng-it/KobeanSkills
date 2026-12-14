# Master Technical Implementation Plan: KobeanSkills v0.4 ("Golden Core 5")

```yaml
# === AI MACHINE CONTRACT (LAYER 2 HEADER) ===
plan_id: "specs/002-kobean-v04/plan.md"
spec_ref: "specs/002-kobean-v04/spec.md"
threats_ref: "specs/002-kobean-v04/threats.md"
data_model_ref: "specs/002-kobean-v04/data-model.md"
contracts_ref:
  - "specs/002-kobean-v04/contracts/cli-commands.md"
  - "specs/002-kobean-v04/contracts/agent-protocols.md"
adrs:
  - "docs/adr/ADR-004-context-bill-budget-and-asd-ste100-voice.md"
  - "docs/adr/ADR-005-agent-shield-freeze-and-pr-evidence-receipts.md"
status: "Approved"
date: "2026-12-14"
persona: "auto"
owners: ["architect"]
roles_assigned: ["backend", "architect", "atlas-architect", "ui-ux-designer", "qa", "tech-writer"]
execution_waves:
  - wave: 1
    slug: "budget-shield-and-freeze"
    playbook: "specs/002-kobean-v04/playbooks/phase-1-budget-shield-and-freeze.md"
  - wave: 2
    slug: "glossary-memory-and-receipt"
    playbook: "specs/002-kobean-v04/playbooks/phase-2-glossary-memory-and-receipt.md"
  - wave: 3
    slug: "editorial-atlas-and-ui-finish"
    playbook: "specs/002-kobean-v04/playbooks/phase-3-editorial-atlas-and-ui-finish.md"
  - wave: 4
    slug: "evals-docs-and-release"
    playbook: "specs/002-kobean-v04/playbooks/phase-4-evals-docs-and-release.md"
```

---

## Layer 1: Human Rollout Summary

- **Architecture Approach:** Extend our zero-dependency Node.js CLI (`bin/kobean.js`) and existing 10 `kb-*` skills in-place—zero new skill folders, zero background daemons, and 100% backward compatibility with `v0.3.0` `.kobean/` workspaces.
- **Blast Radius:** Modifies `bin/kobean.js`, `doctrine.md`, `rules/AGENTS.md`, `templates/{project.yaml,memory.yaml,PULL_REQUEST_TEMPLATE.md}`, `references/{design,checklists}/*`, 9 `skills/kb-*/SKILL.md` files, and `scripts/lint.sh`; adds 3 new `node:test` files and a lightweight `evals/` benchmark suite.
- **Rollout Sequence (4 Waves):**
  1. **Wave 1 (Budget, Shield & Surgical Core):** `kobean budget`, `kobean shield`, `kobean freeze` + `role verify` precedence, ASD-STE100 & Karpathy Surgical-Diff doctrine.
  2. **Wave 2 (Glossary, Memory v2 & PR Receipts):** `kobean glossary`, 2-tier `kobean memory index|hit|mine`, `kobean pr-receipt`, 8-field `input_hash` handoffs, and 3 opt-in MCP presets (`headroom`, `claude-mem`, `rea`).
  3. **Wave 3 (Editorial Atlas 2.0 & UI DOM Gate):** `kb-atlas` `diagnose` + Editorial SVG (`4px`/`1px`/`0`-shadow) + `ATLAS-SVG-001..004` geometric checks + `kb-ui` Computed DOM Finish Gate.
  4. **Wave 4 (Empirical Evals, Docs & `v0.4.0` Ship):** `evals/run-evals.js`, Context-Bill CI gate in `scripts/lint.sh`, `SOURCES.md`/`README.md`/`docs/index.html` updates, and `v0.4.0` release receipt.
- **Primary Risks & Mitigations:** Adding `v0.4` instructions to `AGENTS.md`/`SKILL.md` could creep past the `1,800`-token passive Context-Bill cap; mitigated by building `kobean budget` *first* in Wave 1 and moving detailed rules into on-demand `references/` checklists.
- **Verification Gate:** `npm run check && npm run eval && node bin/kobean.js budget && node bin/kobean.js shield && betterleaks dir .` -> all `exit 0`.

```mermaid
flowchart LR
  W1["Wave 1: budget + shield + freeze + Surgical Rules"] --> W2["Wave 2: glossary + memory v2 + pr-receipt + 3 MCPs"]
  W2 --> W3["Wave 3: Editorial Atlas 2.0 + Diagnose + UI DOM Gate"]
  W3 --> W4["Wave 4: Skill Evals + CI Context-Bill + v0.4.0 Ship"]
```

---

## Layer 2: Technical Implementation Contract

### 1. Codebase Context & Blast Radius (Ponytail Economy)

- **Existing Helpers Reused in `bin/kobean.js`:**
  - `globToRegExp` (`L2181`) & `runRoleVerify` (`L2396`) -> add `freeze:` evaluation ahead of `forbidden:` (`< 25` lines).
  - `parseProjectYaml` (`L2224`) & `serializeProjectYaml` (`L935`) -> extend for `concise`, `freeze`, and `glossary`.
  - `parseMemoryYaml` (`L2279`), `serializeMemoryYaml` (`L2305`), `runMemory` (`L2666`) -> add float `confidence` normalization (`"high" -> 0.85`), `index`, `hit`, and `mine`.
  - `runAtlasCheck` (`L1913`) -> append `lintInlineSvgGeometry(content, docRel, options)` helper (`ATLAS-SVG-001..004`).
  - `MCP_PRESETS` (`L19-L610`) -> add `headroom`, `claude-mem`, and `rea` under `'Agent Optimization & RE'`.

#### Files to Create (`5` implementation/test files beyond `specs/002-*` & `docs/adr/*`)
| File Path | Wave | 1-Line Responsibility |
| :--- | :---: | :--- |
| `tests/budget-and-shield.test.js` | 1 | Red/Green tests for `kobean budget` caps and `kobean shield` (`SHIELD-INJ/EXEC/SEC`) |
| `tests/glossary-freeze-receipt.test.js` | 2 | Red/Green tests for `freeze` precedence, `glossary` CRUD, `memory index/hit/mine`, `pr-receipt`, and 48 MCP presets |
| `tests/atlas-editorial.test.js` | 3 | Red/Green tests for `ATLAS-SVG-001..004` overlap/clipping/shadow detection and `diagnose` manifest validation |
| `evals/run-evals.js` | 4 | Zero-dependency Node benchmark runner scoring deterministic A/B skill & gate fixtures (`npm run eval`) |
| `evals/cases/core-v04-cases.json` | 4 | Seeded golden test cases for Context-Bill, AgentShield, Surgical-Diff, UI anti-slop, and SVG collision gates |

#### Files to Modify (`24` files)
| File / Glob | Wave | Exact Surgical Change |
| :--- | :---: | :--- |
| `bin/kobean.js` | 1, 2, 3 | Add `runBudget`, `runShield`, `runFreeze`, `runGlossary`, `runPrReceipt`, `memory index\|hit\|mine`, `ATLAS-SVG-*`, and 3 MCP presets |
| `rules/AGENTS.md` | 1 | Add Karpathy Surgical-Diff + ASD-STE100 + `freeze`/`shield` defaults while keeping file `<= 32` lines / `< 550` tokens |
| `doctrine.md` | 1, 2 | Add §3.1 Surgical Diff, §5.5 Freeze/Shield/8-Field `input_hash` Handoff + GSD Waves, §7.2 ASD-STE100 Voice, §7.3 Glossary & 2-Tier Memory |
| `templates/project.yaml` | 2 | Add `concise: "standard"`, `freeze: []`, and `glossary: {}` schema v2 fields |
| `templates/memory.yaml` | 2 | Update `schema_version: 2`, numeric `confidence: 0.85`, and `kobean memory index` usage header |
| `templates/PULL_REQUEST_TEMPLATE.md` | 2 | Add commit-bound `PR Evidence Receipt` section (`kobean pr-receipt --markdown`) |
| `references/design/diagrams-and-workflows.md` | 3 | Add Editorial SVG (`4px`/`1px`/`0`-shadow/`1`-accent), `diagnose` mode smells, Conclusion-First panels, and 4 diagram types |
| `references/checklists/atlas-quality.md` | 3 | Document `ATLAS-SVG-001..004` geometric checks and `diagnose` citation requirements |
| `references/checklists/ui-gates.md` | 3 | Add Computed Browser DOM Finish Gate (`evaluate_script`) and domain-to-`DESIGN.md` synthesis checklist |
| `skills/kb-{router,spec,plan,build,ui,atlas,debug,review,git,ship}/SKILL.md` | 2, 3 | Wire `glossary`, `memory index`, `freeze`, `shield`, `diagnose`, Computed DOM Gate, 2nd-model review & `pr-receipt` within `1,800t` passive budget |
| `scripts/lint.sh` & `package.json` | 4 | Call `node bin/kobean.js budget` + `node bin/kobean.js shield` in `lint.sh`; bump version to `0.4.0`; add `"eval": "node evals/run-evals.js"` |
| `SOURCES.md`, `README.md`, `GUIDE.md`, `DOGFOOD.md`, `docs/index.html` | 4 | Pin new upstream commits (`gstack`, `caveman`, `karpathy`, `mattpocock`, `ecc`, `diagram-design`, `gsd-core`, `headroom`, `claude-mem`, `rea`) and document `v0.4.0` |

---

### 2. Multi-Agent Wave & Role Write Ownership (Zero Collision)

| Worker / Wave | Active Role | Exclusive Write Paths |
| :--- | :--- | :--- |
| **Worker A (CLI & Tests — Waves 1–3)** | `backend` | `bin/kobean.js`, `tests/**`, `evals/**`, `scripts/lint.sh`, `package.json` |
| **Worker B (Doctrine & Templates — Waves 1–2)** | `architect` | `doctrine.md`, `rules/AGENTS.md`, `templates/**` |
| **Worker C (Atlas, UI & Skills — Waves 2–3)** | `atlas-architect` / `ui-ux-designer` | `references/design/**`, `references/checklists/**`, `skills/kb-*/SKILL.md` |
| **Worker D (Docs, Portal & Ship — Wave 4)** | `tech-writer` | `SOURCES.md`, `README.md`, `GUIDE.md`, `DOGFOOD.md`, `docs/index.html` |

---

### 3. Cross-Artifact Consistency Matrix (`speckit.analyze`)

| `spec.md` Scenario / `threats.md` ID | Contract Reference | Wave Playbook | Failing Test (Red Phase) |
| :--- | :--- | :---: | :--- |
| **SC-01:** Context-Bill Budget & ASD-STE100 / Surgical Diff | `cli-commands.md` §1, `agent-protocols.md` §1–2 | Wave 1 | `tests/budget-and-shield.test.js` |
| **SC-02 + T-01..04:** `kobean shield` & `freeze:` Precedence | `cli-commands.md` §2–3, `threats.md` T-01..04 | Wave 1 & 2 | `tests/budget-and-shield.test.js`, `tests/glossary-freeze-receipt.test.js` |
| **SC-03 + T-05:** `pr-receipt`, Wave Execution & `input_hash` | `cli-commands.md` §6, `agent-protocols.md` §4 | Wave 2 | `tests/glossary-freeze-receipt.test.js` |
| **SC-04 + T-06:** `glossary` & 2-Tier `memory` (`index`/`hit`/`mine`) | `cli-commands.md` §4–5, `agent-protocols.md` §3 | Wave 2 | `tests/glossary-freeze-receipt.test.js` |
| **SC-05:** Editorial SVG Atlas 2.0, `diagnose` & `ATLAS-SVG-*` | `cli-commands.md` §7, `agent-protocols.md` §5 | Wave 3 | `tests/atlas-editorial.test.js` |
| **SC-06:** Computed DOM Finish Gate, 3 MCPs & Skill Evals | `cli-commands.md` §8, `agent-protocols.md` §6 | Wave 2, 3 & 4 | `evals/run-evals.js`, `tests/glossary-freeze-receipt.test.js` |

---

### 4. Beads Task Graph Seeding Commands (`.beads/` — Execute at Start of `kb-build`)

> **Rule:** Task execution state is tracked exclusively in `.beads/` via `bd` during `kb-build` (never via `tasks.md`). Run these commands at the start of `kb-build` (and ensure `.beads/` is gitignored if keeping the published npm tree clean):

```bash
bd init
W1=$(bd create "Wave 1: Context-Bill budget, AgentShield, freeze precedence & Surgical/ASD-STE100 rules [role:backend+architect] [spec:002]" -t task -p 1 --json | node -e 'console.log(JSON.parse(require("fs").readFileSync(0,"utf8")).id)')
W2=$(bd create "Wave 2: Ubiquitous glossary, 2-tier memory v2, pr-receipt, 8-field handoff & 3 MCP presets [role:backend+architect] [spec:002]" -t task -p 1 --json | node -e 'console.log(JSON.parse(require("fs").readFileSync(0,"utf8")).id)')
W3=$(bd create "Wave 3: Editorial SVG Atlas 2.0, Architecture Diagnosis, SVG geometry linter & UI DOM gate [role:atlas-architect+ui-ux-designer] [spec:002]" -t task -p 2 --json | node -e 'console.log(JSON.parse(require("fs").readFileSync(0,"utf8")).id)')
W4=$(bd create "Wave 4: Empirical evals harness, CI lint integration, docs/portal update & v0.4.0 release [role:qa+tech-writer] [spec:002]" -t task -p 2 --json | node -e 'console.log(JSON.parse(require("fs").readFileSync(0,"utf8")).id)')
bd dep add "$W1" "$W2"
bd dep add "$W2" "$W3"
bd dep add "$W3" "$W4"
bd ready --json
```
