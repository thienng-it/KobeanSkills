# KobeanSkills v0.3 — Master Architecture & Implementation Blueprint

> **Purpose:** Single entry-point blueprint preparing `KobeanSkills` to evolve into a **deterministic multi-agent AI organization** with **state-of-the-art minimalist UI/UX craft**, **persona-adaptive Dual-Layer outputs**, **3-tier token economy**, and **bounded scoped self-learning**.

---

## 1. Folder & Document Map

| Document | Audience | What It Defines |
| :--- | :--- | :--- |
| [`spec.md`](./spec.md) | Humans + `po` / `qa` | Executive business logic, Ponytail Ultra gate, 7 Given/When/Then scenarios, and OpenSpec delta summary |
| [`data-model.md`](./data-model.md) | `architect` + Build Roles | Exact schemas for `.kobean/project.yaml`, `.kobean/memory.yaml`, `DESIGN.md`, Role v2 YAML, and 7-field Handoff Packet |
| [`plan.md`](./plan.md) | Orchestrator (`kb-plan` / `kb-build`) | Blast-radius file inventory (12 new, 38 modified), parallel worker split, TDD consistency matrix, and rollback plan |
| [`contracts/cli-commands.md`](./contracts/cli-commands.md) | `backend` (`bin/kobean.js`) | Exact flags, exit codes, JSON schemas, UI check ruleset (`UI-A11Y-*`, `UI-SLOP-*`), and 4 `Design & UI` MCP presets |
| [`contracts/agent-protocols.md`](./contracts/agent-protocols.md) | All 24 Roles & `kb-*` Skills | 3-Tier Token Budget Matrix, 4 Persona output modes, 24-Role Escalation/Retry table, and Safe Self-Learning rules |
| [`playbooks/phase-1-org-foundation.md`](./playbooks/phase-1-org-foundation.md) | Phase 1 Workers | Portable roles cleanup, escalation fields, Auto-Sense `kobean init`, `kobean status`, and `kobean role verify` |
| [`playbooks/phase-2-minimalist-ui-ux.md`](./playbooks/phase-2-minimalist-ui-ux.md) | Phase 2 Workers | `templates/DESIGN.md`, `optical-motion.md`, `ui-gates.md`, `kb-ui` v2, 4 Design MCPs, and `kobean ui check` |
| [`playbooks/phase-3-adaptive-intelligence.md`](./playbooks/phase-3-adaptive-intelligence.md) | Phase 3 Workers | Dual-Layer Persona templates, 3-Tier Token Budget in `doctrine.md`/`kb-*`, Next-Action Compass, and `kobean memory` |
| [`playbooks/phase-4-evals-and-release.md`](./playbooks/phase-4-evals-and-release.md) | Phase 4 Workers | `scripts/lint.sh` v2 real glob-overlap math, routing contract tests, `README`/`GUIDE` updates, and `v0.3.0` release gate |

### Supporting Architecture Decision Records (`docs/adr/`)
- [`ADR-001: Dual-Layer Persona Artifacts & Compact AI Wire Contracts`](../../docs/adr/ADR-001-dual-layer-persona-and-ai-contracts.md)
- [`ADR-002: DESIGN.md + PRODUCT.md Separation & Deterministic UI Gates`](../../docs/adr/ADR-002-design-md-and-minimalist-ui-gates.md)
- [`ADR-003: Upgrade-Safe .kobean/project.yaml Overlay & Bounded Scoped Memory`](../../docs/adr/ADR-003-bounded-scoped-project-memory.md)

---

## 2. How to Execute Any Phase Later (1-Line Prompts)

Whenever you are ready to implement, run **all phases sequentially** or **one phase at a time** from a fresh session:

```text
# Execute Phase 1 (Org Foundation, Auto-Sense Init & Role Verify):
"Execute specs/001-kobean-org-v2/playbooks/phase-1-org-foundation.md using kb-build TDD."

# Execute Phase 2 (Minimalist UI/UX, DESIGN.md, Design MCPs & UI Check):
"Execute specs/001-kobean-org-v2/playbooks/phase-2-minimalist-ui-ux.md using kb-build TDD."

# Execute Phase 3 (Personas, 3-Tier Token Economy & Self-Learning Memory):
"Execute specs/001-kobean-org-v2/playbooks/phase-3-adaptive-intelligence.md using kb-build TDD."

# Execute Phase 4 (Linter v2, Automated Test Suite & v0.3.0 Release):
"Execute specs/001-kobean-org-v2/playbooks/phase-4-evals-and-release.md using kb-build and kb-review."

# Or run all 4 phases end-to-end with parallel non-overlapping workers:
"Seed .beads/ from specs/001-kobean-org-v2/plan.md and execute Phases 1–4 end-to-end."
```
