# Feature Specification: KobeanSkills v0.3 — Autonomous AI Organization, Minimalist UI/UX System & Adaptive Intelligence

```yaml
# === AI MACHINE CONTRACT (LAYER 2 HEADER) ===
spec_id: "specs/001-kobean-org-v2/spec.md"
version: "0.3.0"
status: "Approved"
date: "2026-11-30"
mode: "Brownfield Delta"
trust_boundary_touched: false
owners:
  product: "po"
  architecture: "architect"
  ui_system: "ui-ux-designer"
target_agents: ["antigravity", "gemini-cli", "claude-code", "codex-cli"]
pillars:
  - id: "P1-ORG"
    name: "Deterministic Multi-Agent Organization Governance"
  - id: "P2-UI"
    name: "Minimalist UI/UX Craft, DESIGN.md & Deterministic UI Gates"
  - id: "P3-UX-TOKEN"
    name: "Dual-Layer Persona Artifacts, Guided Setup & 3-Tier Token Economy"
  - id: "P4-LEARN"
    name: "Auto-Profiled Project Overlay & Bounded Scoped Self-Learning"
```

---

## Human Executive Summary (Layer 1 — Plain Business Logic)

- **For Founders / PMs:** Plug KobeanSkills into any codebase with a single command (`npx kobean-skills init`). It automatically detects the tech stack, adapts explanations to your role (plain business flows on top, exact engineering schemas underneath), prevents AI agents from shipping generic "AI slop" UI, and learns your project's rules over time without slowing down or breaking on updates.
- **For Designers:** Adopts the industry-standard `DESIGN.md` visual token specification alongside `PRODUCT.md` voice guidelines, adds optical & motion precision laws, connects directly to Figma / `shadcn` / `21st.dev` / localhost visual pin-to-fix (`agentation`), and verifies every screen with a deterministic `kobean ui check` gate.
- **For Engineers & AI Agents:** Replaces honor-system subagent rules with real `git diff` glob enforcement (`kobean role verify`), compact YAML handoff packets (~65% fewer inter-agent tokens), explicit circuit-breakers (`max_retries` + `escalates_to`), 3-tier context loading (`Micro` / `Standard` / `Deep`), bounded project memory (`<= 30` scoped rules in `.kobean/memory.yaml`), and a zero-dependency `node --test` verification suite.

```mermaid
flowchart LR
  Init["kobean init (Auto-Sense)"] --> Profile[".kobean/project.yaml + DESIGN.md"]
  Profile --> Router["kb-router (3-Tier Token Budget)"]
  Router --> Subagents["24 Specialist Roles (Compact YAML Handoffs)"]
  Subagents --> Gates["Deterministic Gates (role verify / ui check / atlas check)"]
  Gates --> Memory[".kobean/memory.yaml (<=30 Scoped Learnings)"]
```

---

## 0. Ponytail Ultra Gate ("Should This Exist?")

- **Problem Statement (What breaks today if we do nothing?):**
  1. **Honor-System Subagents:** `scripts/lint.sh` only checks exact string equality on `writes:` globs, and three core roles (`frontend.yaml`, `content-architect.yaml`, `mobile.yaml`) contain leaked project-specific paths (`src/test/audio.test.ts`, `scripts/export-curriculum.mjs`, `scripts/build-macos-app.sh`). At runtime, nothing prevents a subagent from editing `forbidden:` paths.
  2. **Wiped Customizations & Cold Setup:** `kobean init` (`bin/kobean.js:788-801` and `init.sh:54-61`) blindly copies static files without inspecting the target repository's stack, and users must read a 284-line manual (`GUIDE.md`) to know what to do next.
  3. **UI/UX Ecosystem Gaps:** `kb-ui` only knows `PRODUCT.md`, lacks optical/motion math (`emilkowalski` / `jakubkrehel`), has zero UI/Design MCP connectors in `MCP_PRESETS`, and relies purely on agent self-reporting instead of a deterministic `kobean ui check` CLI gate.
  4. **Token Waste & Unbounded Drift:** Narrative inter-agent handoffs burn context tokens, human docs mix business logic with low-level code jargon, and lessons learned in `kb-debug`/`kb-review` evaporate across sessions.
- **Existing Alternatives Checked:**
  - Raw upstream skill packs (`pbakaus/impeccable`, `nextlevelbuilder/ui-ux-pro-max-skill`, `VoltAgent/awesome-design-md`) provide excellent design references, and `bd` (`.beads/`) already solves task-state tracking. However, none provide cross-agent (`Antigravity` + `Claude` + `Codex`) role isolation, deterministic `git diff` boundary verification, tiered token routing, or bounded scoped project memory.
- **Smallest Viable Scope (What we explicitly cut):**
  - **Cut:** Heavy external npm dependencies in `bin/kobean.js` (keep 100% zero-dependency Node.js stdlib).
  - **Cut:** Vector databases or background daemon processes for self-learning (use deterministic, git-trackable `.kobean/memory.yaml` capped at `<= 30` scoped entries).
  - **Cut:** Rigid CSS framework lock-in (encode framework-agnostic optical & motion principles rather than forcing a single component library).

---

## 1. User Scenarios & Acceptance Criteria

### Scenario 1 — Frictionless Auto-Sense Setup & Upgrade Safety (Priority: P1)
- **Given** an existing repository (e.g., Next.js + TypeScript + Vitest, Go service, Python FastAPI, SwiftPM, or monorepo `apps/*`)
- **When** a developer runs `npx kobean-skills init` (or `kobean init --upgrade` on an already-initialized repo)
- **Then** the CLI inspects project manifests in `< 2s`, generates `.kobean/project.yaml` mapping detected stack, test runner, UI framework, default `persona: auto`, and workspace role-write overrides—while **preserving** existing `.kobean/project.yaml`, `.kobean/memory.yaml`, `.kobean/mcp.json`, `.kobean/constitution.md`, `DESIGN.md`, and `PRODUCT.md` untouched on upgrades, and prints a 3-line **Quick-Start Next-Action Compass**.

### Scenario 2 — Dual-Layer Persona Output & AI Machine Contracts (Priority: P1)
- **Given** `.kobean/project.yaml` specifies `persona: auto | executive | designer | engineer`
- **When** `kb-spec`, `kb-plan`, or `kb-atlas` generates an artifact or explains business logic
- **Then** the output contains **(1) Layer 1 (Human View)** written in plain, jargon-calibrated bullets tailored to the active persona (max 12-node workflow diagram, explicit business outcomes & edge cases) and **(2) Layer 2 (Machine Contract)** formatted in strict YAML/JSON/TypeScript/OpenAPI schemas with `file:start-end` pointers so downstream subagents parse Layer 2 directly without ambiguity.

### Scenario 3 — Deterministic Multi-Agent Role Governance & Escalation (Priority: P1)
- **Given** a multi-agent workflow running parallel or sequential roles (`frontend`, `backend`, `reviewer`, `qa`)
- **When** a role subagent finishes work and runs `kobean role verify <role>`
- **Then** the CLI resolves `roles/<role>.yaml` + `.kobean/project.yaml` path overrides against `git diff --name-only` using real glob matching, exits `0` only if every modified path matches `writes:` and zero match `forbidden:`, requires a compact 7-field YAML handoff packet, and triggers mandatory escalation (`escalates_to`) if `max_retries` (`3` test failures or `2` review-fix cycles) is reached.

### Scenario 4 — Minimalist UI/UX System (`DESIGN.md` + Optical/Motion + Design MCPs + `ui check`) (Priority: P1)
- **Given** a user builds, polishes, or fixes UI via `kb-ui`
- **When** `kb-ui` executes
- **Then** it reads `DESIGN.md` first as the visual token contract (falling back to or pairing with `PRODUCT.md` for voice/domain, or scaffolding `DESIGN.md` from `templates/DESIGN.md`), applies `references/design/optical-motion.md` when styling/animating, supports opt-in MCP presets (`figma-context`, `agentation`, `shadcn`, `21st-dev`), and passes `kobean ui check` with zero hard accessibility or anti-slop errors before completion.

### Scenario 5 — 3-Tier Smart Token Budgeting (Priority: P1)
- **Given** any incoming user prompt routed through `kb-router` (or `rules/AGENTS.md`)
- **When** the orchestrator classifies task complexity and blast radius
- **Then** it selects **Micro Tier** (`< 20` lines, 1 file -> inline execution, ~300-token guardrail slice, skip spec/plan), **Standard Tier** (`1–3` files -> active role YAML + single stack/design reference + scoped memory), or **Deep Tier** (`3+` modules / architecture / security -> delegate noisy scans to `flash`/`flash_lite` `research` subagents returning compact YAML packets).

### Scenario 6 — Bounded, Scope-Tagged Self-Learning (`.kobean/memory.yaml`) (Priority: P2)
- **Given** a root-cause bug fix in `kb-debug`, a recurring repo convention caught in `kb-review`, or an explicit user correction
- **When** a reusable project lesson is identified (or `kobean memory add` is invoked)
- **Then** a typed rule (`id`, `scope`, `trigger`, `rule`, `source`, `created_at`) is stored in `.kobean/memory.yaml` (hard-capped at `30` active entries; `kobean memory compact` deduplicates and flags mature rules for promotion to `.kobean/constitution.md`), and build/review roles load **only** entries matching `global` + their active `scope` (`ui`, `api`, `db`, `auth`, `test`, `build`, `ci`).

### Scenario 7 — Zero-Dependency Automated Verification Suite (Priority: P2)
- **Given** modifications to `bin/kobean.js`, `roles/*.yaml`, `skills/kb-*`, or templates
- **When** `npm test` and `npm run lint` are executed
- **Then** `node --test tests/*.test.js` validates `init` auto-profiling, upgrade preservation, MCP 4-agent sync, `atlas check`, `ui check`, `role verify`, `memory` lifecycle, and golden routing fixtures—and `scripts/lint.sh` verifies real glob non-intersection across parallel build roles.

---

## 2. Delta Summary (Brownfield OpenSpec Delta)

- **ADDED:**
  - `templates/DESIGN.md` — Portable minimalist visual identity & token contract (`google-labs-code/design.md` compatible).
  - `templates/project.yaml` — Auto-detected repository stack, test runner, `persona`, and role write-glob overlay template.
  - `templates/memory.yaml` — Bounded (`<= 30`), scope-tagged institutional project memory template.
  - `references/design/optical-motion.md` — Progressive-disclosure optical geometry, concentric radii, shadow tokens, and restrained motion physics (`emilkowalski` + `jakubkrehel` distillation).
  - `references/checklists/ui-gates.md` — Deterministic static & live accessibility/anti-slop verification rules backing `kobean ui check`.
  - CLI subcommands in `bin/kobean.js`:
    - `kobean init [--upgrade] [--persona <p>]` (auto-sense profiler + state preservation)
    - `kobean role verify <role> [--base <ref>] [--json]` (real `git diff` glob boundary guard)
    - `kobean ui check [dir] [--url <url>] [--strict] [--json]` (deterministic UI/UX & WCAG gate)
    - `kobean memory <list|add|remove|compact> [options]` (bounded project self-learning manager)
    - `kobean status [dir] [--json]` (1-screen org compass: stack, active Beads, memory count, gates, next recommended action)
  - 4 new `Design & UI` MCP presets in `bin/kobean.js`: `figma-context`, `agentation`, `shadcn`, `21st-dev` (expanding catalog from 41 to 45 connectors across 8 categories).
  - `tests/` zero-dependency Node test suite (`cli.test.js`, `role-verify.test.js`, `ui-check.test.js`, `memory.test.js`, `routing-fixtures.test.js`).
- **MODIFIED:**
  - `doctrine.md` — Add Dual-Layer Artifact Standard, 3-Tier Context/Token Budget Matrix, Compact YAML Handoff Wire Protocol, Escalation/Circuit-Breaker Rules (`max_retries`), `DESIGN.md` + `PRODUCT.md` precedence, and Scoped Memory injection rules.
  - `roles/*.yaml` (all 24 contracts) — Remove leaked repo-specific paths (`src/test/audio.test.ts`, `scripts/export-curriculum.mjs`, `scripts/build-macos-app.sh`), add `DESIGN.md` to `ui-ux-designer.yaml`/`frontend.yaml`, and add required `escalates_to`, `max_retries`, `memory_scopes`, and structured `handoff_schema` fields.
  - `skills/kb-*/SKILL.md` (`kb-router`, `kb-spec`, `kb-plan`, `kb-build`, `kb-ui`, `kb-atlas`, `kb-review`, `kb-debug`, `kb-ship`) — Wire 3-tier token loading, Dual-Layer output, Next-Action Compass, `DESIGN.md` + `optical-motion.md`, `kobean role verify`, `kobean ui check`, and `.kobean/memory.yaml` hooks.
  - `rules/AGENTS.md`, `init.sh`, `scripts/lint.sh`, `package.json`, `README.md`, `GUIDE.md`, `SOURCES.md`, `DOGFOOD.md` — Align comments, glob overlap linter, `npm test` script, and documentation with v0.3 architecture.
- **REMOVED:**
  - Hardcoded project-specific file paths inside `roles/frontend.yaml`, `roles/content-architect.yaml`, and `roles/mobile.yaml`.
  - Stale `"8 entry skills, 22 role contracts"` header comments in `init.sh`.

---

## 3. Edge Cases & Failure Modes

- **Monorepos & Non-JS Stacks (Go / Rust / Python / Swift):** If no `package.json` exists, `kobean init` detects `go.mod`, `Cargo.toml`, `pyproject.toml`, or `Package.swift` cleanly without crashing, and maps role write globs (`cmd/**`, `internal/**`, `crates/**`, `Sources/**`) in `.kobean/project.yaml`.
- **Legitimate Brand Colors vs. Anti-Slop Warnings in `kobean ui check`:** Brand colors explicitly declared in `DESIGN.md` are allowlisted automatically so `kobean ui check` never raises false-positive palette warnings on intentional brand tokens.
- **Memory Overflow (`> 30` entries) or Contradictory Learnings:** `kobean memory add` refuses silent unbounded growth past `30` entries—prompting or auto-running `kobean memory compact` to deduplicate by `scope + trigger` and archive superseded entries.
- **Untracked Files During `kobean role verify`:** `kobean role verify` inspects **both** `git diff --name-only` (tracked modifications + staged changes) AND `git ls-files --others --exclude-standard` (newly created untracked files) so a subagent cannot bypass `forbidden:` globs by creating brand-new untracked files.
- **Offline / Air-Gapped Environments:** Every core CLI gate (`init`, `status`, `role verify`, `ui check` static mode, `atlas check`, `memory`) uses 100% Node.js standard library (`fs`, `path`, `child_process`) with zero network calls.
- **Security / Trust Boundary:** `No` — All configuration, memory, and gate checks operate strictly on local repository files with zero executable scripts inside `skills/`, `roles/`, `references/`, or `templates/` (enforced by `scripts/lint.sh`).

---

## 4. Out of Scope

- Cloud-hosted telemetry, remote SaaS accounts, or external databases for agent state.
- Replacing `.beads/` (`bd`) as the task-graph engine (`.beads/` remains single owner of task state).
- Mandatory runtime hooks that block human developers from editing files manually via `git commit` unless they explicitly opt into pre-commit gates.
