# Feature Specification: KobeanSkills v0.4 — Context-Bill Discipline, AgentShield Trust Gates, Ubiquitous Glossary, Editorial Atlas 2.0 & Empirical Evals

```yaml
# === AI MACHINE CONTRACT (LAYER 2 HEADER) ===
spec_id: "specs/002-kobean-v04/spec.md"
version: "0.4.0"
status: "Approved"
date: "2026-12-14"
mode: "Brownfield Delta"
persona: "auto"
owners:
  product: "po"
  architecture: "architect"
  security: "threat-modeler"
  ui_atlas: "atlas-architect"
security_trigger: true
threats_ref: "specs/002-kobean-v04/threats.md"
target_agents: ["antigravity", "gemini-cli", "claude-code", "codex-cli"]
pillars:
  - id: "P1-BUDGET-VOICE"
    name: "Context-Bill Budget Gate, Surgical Diffs & ASD-STE100 Controlled-English Precision"
  - id: "P2-TRUST-SHIP"
    name: "AgentShield Audit, Freeze Locks, Wave Checkpoints & Commit-Bound PR Evidence Receipts"
  - id: "P3-GLOSSARY-MEM"
    name: "Ubiquitous Language Glossary & Confidence-Scored 2-Tier Memory Index"
  - id: "P4-ATLAS-EDITORIAL"
    name: "Editorial SVG Atlas 2.0, Architecture Diagnosis & Geometric Overlap Linting"
  - id: "P5-UI-EVALS"
    name: "Domain-Driven DESIGN.md Synthesis, Computed DOM Finish Gate & Empirical Skill Evals"
scenarios:
  - id: "SC-01"
    priority: "P1"
    title: "Passive Context-Bill Budget Enforcement & ASD-STE100 Surgical Execution"
  - id: "SC-02"
    priority: "P1"
    title: "AgentShield Config/Skill Audit & Freeze-Glob Write Protection"
  - id: "SC-03"
    priority: "P1"
    title: "Commit-Bound PR Evidence Receipt, Wave Checkpoints & Optional 2nd-Model Review"
  - id: "SC-04"
    priority: "P1"
    title: "Ubiquitous Language Glossary & 2-Tier Confidence-Scored Memory"
  - id: "SC-05"
    priority: "P2"
    title: "Editorial SVG Atlas 2.0, Architecture Diagnosis & Geometric Linter"
  - id: "SC-06"
    priority: "P2"
    title: "Computed DOM Finish Gate, Optional Power-User MCP Presets & Skill Evals"
```

---

## Layer 1: Human Business Summary

- **Goal:** Upgrade KobeanSkills to `v0.4.0` by distilling the highest-ROI breakthroughs from 19 leading agent repositories (`gstack`, `caveman`, `karpathy`, `mattpocock`, `ecc`, `claude-mem`, `headroom`, `gsd-core`, `diagram-design`, `archify`, `taste-skill`) while preserving a **100% zero-dependency, daemon-free Node.js core** and **strictly 10 `kb-*` entry skills**.
- **Happy Path:** Every session loads `< 1,800` passive tokens (`kobean budget`), speaks crisp ASD-STE100 English (~30% fewer output tokens), uses shared project nouns (`glossary:`), blocks edits on frozen paths (`freeze:`) and unsafe agent configs (`kobean shield`), diagnoses architecture smells visually (`kb-atlas` `diagnose`), and ships PRs carrying commit-bound verification receipts (`kobean ship receipt`).
- **Key Edge Cases:** Frozen globs reject traversal/symlink escapes; `kobean shield` flags prompt-injection and raw secret leaks before MCP sync; `memory index` returns ~10-token headers before fetching full rules; security/destructive warnings automatically switch from terse prose to explicit full sentences.
- **Scope Cuts (Ponytail Ultra):** Rejected bundling 300+ skills (`ECC`), Python/Bun/SQLite background daemons (`claude-mem`, `headroom`, `BMAD`), fragile social scrapers (`agent-reach`), and `.pptx` Python compilers (`ppt-master`) in core—exposing `headroom`, `claude-mem`, and `rea` solely as opt-in 1-command `kobean mcp` presets.
- **Next Step:** Execute [`specs/002-kobean-v04/plan.md`](./plan.md) across 4 TDD waves with non-overlapping role boundaries.

```mermaid
flowchart LR
  Budget["kobean budget + shield"] --> Glossary["project.yaml (glossary + freeze)"]
  Glossary --> Router["kb-router (ASD-STE100 + Wave Checkpoints)"]
  Router --> Build["Surgical Diffs + SHA-256 Handoff Packets"]
  Build --> Gates["role verify / ui check / atlas check (SVG + Diagnose)"]
  Gates --> Receipt["Commit-Bound PR Evidence Receipt + Evals"]
```

---

## Layer 2: Technical Specification (AI & Engineering Contract)

### 0. Ponytail Ultra Gate ("Should This Exist?")

- **Problem Statement (What breaks or hurts in `v0.3.0` if we do nothing?):**
  1. **Unmeasured Passive Context Drift:** `scripts/lint.sh` caps single `description` strings at 350 chars, but nothing measures or enforces the *total passive token bill* of `rules/AGENTS.md` + all 10 `skills/kb-*/SKILL.md` frontmatters as skills evolve.
  2. **Collateral Diffs & Verbose Output Tax:** Agents occasionally reformat untouched neighbor lines or emit conversational filler between tool calls, burning 25–40% extra output tokens and polluting PR diffs.
  3. **Unverified Agent Supply Chain & Unprotected Legacy Folders:** `kobean mcp` and third-party skills/configs have no prompt-injection or unsafe-hook scanner (`AgentShield`), `kobean role verify` lacks user-defined `freeze` locks across all roles, and PRs rely on manual checkbox claims rather than a deterministic commit-bound receipt.
  4. **Jargon Drift & Flat Memory Load:** Without a Ubiquitous Language `glossary`, agents invent inconsistent synonyms across specs and code; `.kobean/memory.yaml` lacks numeric confidence decay and a 10× smaller progressive index view.
  5. **Diagram Aesthetic & Structural Smell Blindness:** `kobean atlas check` verifies `file:line` citations, but cannot lint inline SVG text/box collisions or generate an Architecture Diagnosis overlay (cycles, god-modules, layer leaks).
- **Existing Alternatives Checked:**
  - `garrytan/gstack`, `affaan-m/ecc`, `thedotmack/claude-mem`, `headroomlabs-ai/headroom`, and `cathrynlavery/diagram-design` each solve 1–2 slices, but require Bun, Python, Go proxies, or 70–328 skills. Extending `bin/kobean.js` (Node `>= 18` stdlib) and refining our existing 10 `kb-*` skills achieves 90% of the measurable lift at 0 runtime dependency cost.
- **Smallest Viable Scope (Explicitly Cut):**
  - Zero new top-level `skills/kb-*` directories (keep count strictly `== 10`).
  - Zero new `roles/*.yaml` files (keep count strictly `== 24`).
  - Zero background daemons, SQLite binaries, or Python dependencies.

---

### 1. User Scenarios & Acceptance Criteria

#### SC-01 — Passive Context-Bill Budget Enforcement & ASD-STE100 Surgical Execution (Priority: P1)
- **Given** the `KobeanSkills` repository or any initialized workspace
- **When** `kobean budget [--json] [--max-passive <tokens>]` (and `scripts/lint.sh`) runs
- **Then** the CLI deterministically estimates passive always-on tokens (`rules/AGENTS.md` + `skills/kb-*/SKILL.md` YAML frontmatters using `ceil(chars / 4)` + word-boundary calibration), exits `0` only if passive overhead is `<= 1,800` tokens (and each `SKILL.md` body `<= 2,200` tokens), and `rules/AGENTS.md` + `doctrine.md` enforce **Karpathy Surgical-Diff rules** (zero adjacent edits, clean up only self-created orphans) and **ASD-STE100 Controlled-English output** (`Answer first`, `<= 20` words/sentence, payload verbatim, full prose mandatory on security/destructive warnings).

#### SC-02 — AgentShield Config/Skill Audit & Freeze-Glob Write Protection (Priority: P1)
- **Given** a workspace containing `.kobean/mcp.json`, `.kobean/project.yaml` (with optional `freeze: ["legacy/**", "migrations/locked/**"]`), rules, or skill markdown files
- **When** `kobean shield [dir] [--strict] [--json]` or `kobean role verify <role>` executes
- **Then** `kobean shield` scans MCP server args/env, markdown rules/skills, and hook configs for prompt-injection directives (`ignore previous instructions`, hidden HTML comment payloads, zero-width unicode), shell-injection/curl-pipe-sh traps, hardcoded credentials, and wildcard dangerous flags (`SHIELD-INJ-*`, `SHIELD-EXEC-*`, `SHIELD-SEC-*`), exiting non-zero on `HIGH`/`CRITICAL` findings; and `kobean role verify <role>` fails immediately (`exit 1`) if *any* role touches a path matching `project.yaml` `freeze:` globs (even if that path normally matches the role's `writes:`).

#### SC-03 — Commit-Bound PR Evidence Receipt, Wave Checkpoints & Optional 2nd-Model Review (Priority: P1)
- **Given** a completed branch ready for review or merge
- **When** `kobean pr-receipt [--base <ref>] [--json] [--markdown]` runs during `kb-review` / `kb-ship` / `kb-git`
- **Then** the CLI generates a deterministic, commit-bound Markdown + YAML receipt containing `head_sha`, `base_sha`, `diff_stats` (files/insertions/deletions), `gates` (`role_verify`, `shield`, `ui_check`, `atlas_check`, `budget`), `test_summary`, `packet_input_hash` (SHA-256 for idempotent re-verification skip), and `second_model_review` status (`verified | skipped-single-host`); and `doctrine.md` enforces **GSD Wave Execution** (fresh subagent context waves + SHA-256 `input_hash` anti-injection handoff packets) for `Tier C: Deep` multi-wave tasks.

#### SC-04 — Ubiquitous Language Glossary & 2-Tier Confidence-Scored Memory (Priority: P1)
- **Given** `.kobean/project.yaml` and `.kobean/memory.yaml`
- **When** `kb-spec` conducts grilling or a developer runs `kobean glossary <list|add|remove>` and `kobean memory <index|list|add|hit|compact>`
- **Then** `project.yaml` persists a `glossary:` map of canonical domain nouns (`term -> 1-line definition`, preserved across `kobean init --upgrade`), and `kobean memory` supports numeric confidence (`0.30`..`1.00`, boosted `+0.10` per `hit`), `kobean memory index [--scope <s>]` returning ultra-compact `~10`-token `ID | scope | confidence | trigger` rows for progressive disclosure, and `kobean memory mine [log-file]` extracting candidate rules from test/review failure logs for user confirmation.

#### SC-05 — Editorial SVG Atlas 2.0, Architecture Diagnosis & Geometric Linter (Priority: P2)
- **Given** a codebase or standalone HTML/SVG diagram under `docs/atlas/`
- **When** `kb-atlas` runs in `diagnose`, `explainer`, or `editorial-svg` mode and `kobean atlas check [dir] [--json]` verifies the output
- **Then** `kb-atlas` supports **Architecture Diagnosis** (flagging circular dependencies, god-files `> 800` lines / high fan-in, and cross-layer violations with `file:line` citations), **Conclusion-First 1-Page Explainers** (1 panel per sub-question), and **Editorial SVG craft** (`4px` coordinate grid, `1px` hairlines, `0` drop-shadows, `<= 4/10` density, `1` focal accent color, plus Event Modeling, Service Blueprint, Wardley, and Quadrant layouts), while `kobean atlas check` additionally detects inline `<svg>` bounding-box clipping (`viewBox` overflow), forbidden `<feDropShadow>`/`drop-shadow` filters in editorial mode, and overlapping `<text>` coordinates.

#### SC-06 — Computed DOM Finish Gate, Optional Power-User MCP Presets & Skill Evals (Priority: P2)
- **Given** UI work in `kb-ui`, MCP configuration in `kobean mcp`, and skill changes in `KobeanSkills`
- **When** `kb-ui` finishes, `kobean mcp marketplace` lists presets, or `npm run eval` executes
- **Then** `kb-ui` includes domain-to-`DESIGN.md` token synthesis and a reusable `chrome-devtools-mcp` **Computed DOM Finish Gate** snippet (verifying equal left/right container margins within `<= 2px`, `0` horizontal scroll overflow at `1440px` & `390px`, and `0` broken images), `MCP_PRESETS` adds 3 vetted opt-in presets (`headroom`, `claude-mem`, `rea` — total `48` presets across `9` categories), and `evals/run-evals.js` scores deterministic A/B skill-impact cases (Context-Bill budget, Surgical-Diff compliance, AgentShield catch rate, UI anti-slop catch rate, Atlas SVG overlap catch rate).

---

### 2. Delta Summary (Brownfield OpenSpec Delta)

- **ADDED:**
  - `specs/002-kobean-v04/{README.md, spec.md, threats.md, data-model.md, plan.md, contracts/*, playbooks/*}` — Complete `v0.4.0` Dual-Layer blueprint.
  - `docs/adr/ADR-004-context-bill-budget-and-asd-ste100-voice.md` & `docs/adr/ADR-005-agent-shield-freeze-and-pr-evidence-receipts.md`.
  - CLI commands in `bin/kobean.js`:
    - `kobean budget [--max-passive <n>] [--json]`
    - `kobean shield [dir] [--strict] [--json]`
    - `kobean freeze <list|add|remove> [glob]`
    - `kobean glossary <list|add|remove> [term] [definition]`
    - `kobean memory index [--scope <s>] [--json]`, `kobean memory hit <id>`, `kobean memory mine [file] [--json]`
    - `kobean pr-receipt [--base <ref>] [--json] [--markdown]`
  - 3 new `Agent Optimization & RE` MCP presets in `bin/kobean.js`: `headroom`, `claude-mem`, `rea` (`45 -> 48` presets).
  - `evals/run-evals.js` + `evals/cases/*.json` — Zero-dependency deterministic benchmark harness (`npm run eval`) inspired by `gstack-evals` & `addyosmani/agent-skills/evals`.
  - `tests/{budget-and-shield.test.js, glossary-freeze-receipt.test.js, atlas-editorial.test.js}` — New `node:test` suites.
- **MODIFIED:**
  - `templates/project.yaml` — Add `concise: "standard" | "ultra"`, `freeze: []`, and `glossary: {}`.
  - `templates/memory.yaml` — Upgrade `confidence` to numeric `0.30..1.00` (backward-compatible with `"high"|"medium"|"low"`) and document 2-tier `index` loading.
  - `templates/PULL_REQUEST_TEMPLATE.md` — Include commit-bound `PR Evidence Receipt` block.
  - `rules/AGENTS.md` & `doctrine.md` — Add Karpathy Surgical-Diff law, ASD-STE100 Controlled-English standard, KV-cache-safe quiet verification blocks, Wave Execution checkpoints, SHA-256 `input_hash` anti-injection handoff packet field (`8` fields), `freeze` lock precedence, and `glossary` lookup.
  - `references/design/diagrams-and-workflows.md` & `references/checklists/atlas-quality.md` — Add Editorial SVG 4px/1px/0-shadow rules, 4 high-signal diagram archetypes (Event Modeling, Service Blueprint, Wardley, Quadrant), Conclusion-First 1-Page Explainer panels, and Architecture Diagnosis smells.
  - `references/checklists/ui-gates.md` — Add Computed DOM Finish Gate script & acceptance thresholds (`taste-skill v2.5`).
  - `skills/kb-{router,spec,plan,build,ui,atlas,review,git,ship}/SKILL.md` — Integrate `glossary`, `memory index`, `freeze`, `shield`, `pr-receipt`, `diagnose`, Computed DOM Finish Gate, and 2nd-model optional cross-review while staying under the `<= 1,800`-token passive Context-Bill cap.
  - `scripts/lint.sh` & `package.json` — Enforce passive Context-Bill token ceiling in CI and expose `npm run eval`.
- **REMOVED:**
  - None (100% backward-compatible with `v0.3.0` `.kobean/project.yaml` and `.kobean/memory.yaml` schemas).

---

### 3. Edge Cases & Failure Modes

- **Legacy `v0.3` Workspace Compatibility:** Missing `freeze:`, `glossary:`, `concise:`, or string `confidence: "high"` in existing `.kobean/*.yaml` files MUST parse cleanly with safe defaults (`freeze: []`, `glossary: {}`, `"high" -> 0.85`, `"medium" -> 0.65`, `"low" -> 0.40`).
- **Symlink / Path Normalization on `freeze:` Globs:** `kobean role verify` MUST normalize relative paths, reject `..` traversal, and check `freeze:` globs *before* `writes:` globs so frozen directories are immutable across all 24 roles.
- **Safety Override on ASD-STE100 Concision:** Security alerts, destructive git/DB commands, and irreversible user confirmations MUST bypass ultra-terse phrasing and emit explicit, unambiguous full sentences.
- **Single-Host Fallback for 2nd-Model Review:** When only one agent CLI/model is authenticated, `kb-review` and `kobean pr-receipt` MUST never block or hang; record `second_model_review: "skipped-single-host"` transparently.

### 4. Out of Scope

- Bundling background HTTP/SQLite worker daemons, Python/uv runtimes, or Go proxy binaries inside `KobeanSkills`.
- Expanding top-level entry skills beyond the canonical 10 `kb-*` skills.
- Web/social scraping tools (`agent-reach`) or PowerPoint `.pptx` generation (`ppt-master`) in core CLI.
