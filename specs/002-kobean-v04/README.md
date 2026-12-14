# KobeanSkills v0.4 — Master Architecture & Implementation Blueprint ("Golden Core 5")

> **Purpose:** Distill the top empirically proven breakthroughs from 19 leading AI-agent ecosystems (`gstack`, `caveman`, `karpathy`, `mattpocock`, `ecc`, `claude-mem`, `headroom`, `gsd-core`, `context-packet`, `diagram-design`, `archify`, `taste-skill`, `addyosmani/evals`) into **KobeanSkills `v0.4.0`**—keeping **100% zero-dependency Node.js**, **zero background daemons**, and **strictly 10 `kb-*` entry skills** (`<= 1,800` passive tokens).

---

## 1. Folder & Document Map

| Document | Audience | What It Defines |
| :--- | :--- | :--- |
| [`spec.md`](./spec.md) | Humans + `po` / `qa` | Executive business summary, Ponytail Ultra gate, 6 Given/When/Then scenarios (`SC-01..06`), and OpenSpec brownfield deltas |
| [`threats.md`](./threats.md) | `threat-modeler` + `security` | STRIDE + DREAD matrix (`T-01..06`) for prompt injection, MCP shell traps, freeze-glob bypasses, receipt spoofing, and memory poisoning |
| [`data-model.md`](./data-model.md) | `architect` + Build Roles | Schema v2 for `project.yaml` (`glossary`, `freeze`, `concise`), `memory.yaml` (float confidence + 2-tier `index`), 8-field `input_hash` Handoff, `budget`, `shield`, `pr-receipt`, and `atlas.json` `diagnose` |
| [`plan.md`](./plan.md) | Orchestrator (`kb-plan` / `kb-build`) | 4-Wave rollout, exact file inventory, non-overlapping multi-agent write ownership, traceability matrix, and `.beads/` (`bd`) seeding script |
| [`contracts/cli-commands.md`](./contracts/cli-commands.md) | `backend` (`bin/kobean.js`) | Exact CLI signatures, exit codes, rule IDs (`SHIELD-*`, `ATLAS-SVG-*`), and 3 new `Agent Optimization & RE` MCP presets (`headroom`, `claude-mem`, `rea`) |
| [`contracts/agent-protocols.md`](./contracts/agent-protocols.md) | All 24 Roles & 10 `kb-*` Skills | ASD-STE100 voice, Karpathy Surgical-Diff law, Glossary + 2-tier memory flow, GSD Wave Execution, Editorial SVG `4px`/`1px`/`0`-shadow + `diagnose`, and Computed DOM Finish Gate |
| [`playbooks/phase-1-budget-shield-and-freeze.md`](./playbooks/phase-1-budget-shield-and-freeze.md) | Wave 1 Workers | `kobean budget`, `kobean shield`, Surgical-Diff + ASD-STE100 rules, and `tests/budget-and-shield.test.js` |
| [`playbooks/phase-2-glossary-memory-and-receipt.md`](./playbooks/phase-2-glossary-memory-and-receipt.md) | Wave 2 Workers | `kobean freeze` + `role verify` precedence, `kobean glossary`, `kobean memory index\|hit\|mine`, `kobean pr-receipt`, 3 MCP presets, and `tests/glossary-freeze-receipt.test.js` |
| [`playbooks/phase-3-editorial-atlas-and-ui-finish.md`](./playbooks/phase-3-editorial-atlas-and-ui-finish.md) | Wave 3 Workers | Editorial SVG Atlas 2.0, Architecture Diagnosis (`diagnose`), `ATLAS-SVG-001..004` geometric linter, Computed DOM Finish Gate, and `tests/atlas-editorial.test.js` |
| [`playbooks/phase-4-evals-docs-and-release.md`](./playbooks/phase-4-evals-docs-and-release.md) | Wave 4 Workers | `evals/run-evals.js` benchmark scorecard, Context-Bill CI gate in `scripts/lint.sh`, `SOURCES.md`/`README.md`/`docs/index.html` refresh, and `v0.4.0` ship gate |

### Supporting Architecture Decision Records (`docs/adr/`)
- [`ADR-004: Passive Context-Bill Budget Gate & ASD-STE100 Controlled-English Voice`](../../docs/adr/ADR-004-context-bill-budget-and-asd-ste100-voice.md)
- [`ADR-005: Zero-Daemon AgentShield, Freeze Locks & Commit-Bound PR Evidence Receipts`](../../docs/adr/ADR-005-agent-shield-freeze-and-pr-evidence-receipts.md)

---

## 2. How to Execute (1-Line Prompts)

Run **one wave at a time** or **all 4 waves end-to-end**:

```text
# Execute all 4 waves end-to-end with TDD and non-overlapping workers:
"Execute specs/002-kobean-v04/plan.md Waves 1–4 end-to-end using kb-build and kb-review."

# Or execute wave-by-wave:
"Execute specs/002-kobean-v04/playbooks/phase-1-budget-shield-and-freeze.md using kb-build TDD."
"Execute specs/002-kobean-v04/playbooks/phase-2-glossary-memory-and-receipt.md using kb-build TDD."
"Execute specs/002-kobean-v04/playbooks/phase-3-editorial-atlas-and-ui-finish.md using kb-build TDD."
"Execute specs/002-kobean-v04/playbooks/phase-4-evals-docs-and-release.md using kb-build and kb-review."
```
