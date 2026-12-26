<div align="center">

# KobeanSkills

**One clean AI engineering team — built for Antigravity, Gemini CLI, Claude Code, and Codex.**

Zero npm dependencies. Strict token budgets. Verified before you ship.

[![Version](https://img.shields.io/badge/version-v0.5.0-0071E3?style=flat-square)](https://github.com/thienng-it/KobeanSkills/releases/tag/v0.5.0)
[![Passive Budget](https://img.shields.io/badge/passive%20budget-1%2C185%20%2F%201%2C800t-16A34A?style=flat-square)](#why-kobeanskills)
[![Roles](https://img.shields.io/badge/roles-24%20v3%20contracts-1D1D1F?style=flat-square)](#the-organization)
[![Tests & Evals](https://img.shields.io/badge/check-27%20tests%20%C2%B7%205%20evals-16A34A?style=flat-square)](#verification--integrity)
[![Zero Deps](https://img.shields.io/badge/dependencies-0-6E6E73?style=flat-square)](#quick-start)

[**Live Docs Portal**](https://thienng-it.github.io/KobeanSkills/) · [**Quick Start**](#quick-start) · [**How It Works**](#how-it-works) · [**Example Prompts**](#just-ask-in-plain-english) · [**CLI Reference**](#cli-commands) · [**MCP Marketplace**](#universal-mcp-manager)

</div>

---

## Quick Start

Install into any repository in **one command** — no cloning required.

```bash
# Fastest with Bun (~50ms)
bunx github:thienng-it/KobeanSkills init

# Or universal Node / npx
npx github:thienng-it/KobeanSkills init
```

<details>
<summary><strong>Other install options (curl, Docker, or machine-wide global)</strong></summary>

```bash
# Zero-dependency shell install (Python, Go, Rust, Swift repos)
curl -fsSL https://raw.githubusercontent.com/thienng-it/KobeanSkills/main/setup.sh | bash

# Docker (zero host tools required)
docker run --rm -v "$(pwd):/workspace" ghcr.io/thienng-it/kobean-skills:latest kobean init

# Global install across ALL repos on your machine (~/.gemini, ~/.claude, ~/.codex)
git clone https://github.com/thienng-it/KobeanSkills.git ~/Developer/KobeanSkills
~/Developer/KobeanSkills/scripts/install.sh
```

</details>

**What `kobean init` does in 2 seconds:**
1. Auto-detects your stack and writes `.kobean/project.yaml` (preserving your memory, glossary, freezes, and `DESIGN.md` on `--upgrade`).
2. Unpacks **10 entry skills**, **24 v3 role contracts**, checklists, and templates into `.kobean/`.
3. Wires discovery automatically for **Antigravity / Gemini CLI**, **Claude Code**, and **Codex CLI**.

```bash
# Check your project compass anytime
npx github:thienng-it/KobeanSkills status
```

---

## Why KobeanSkills

Most agent setups either dump 300+ bloated skills into your prompt or let one generic agent overwrite your codebase unchecked. KobeanSkills gives you an **opinionated, lightweight engineering org** with hard deterministic gates:

| Pillar | What You Get | Measured Proof |
| :--- | :--- | :--- |
| **Tiny Token Bill** | Strictly **10 entry skills** + 24-line rules + `482t` `doctrine-core.md` fast-path. Roles load on demand (`0t` passive tax). | **`1,185 / 1,800t`** CI-enforced cap |
| **Cache-Safe Harness** | `kobean harness sync` wires deferred MCP (`ENABLE_TOOL_SEARCH=auto`), sorted/pinned configs, Codex `24h`/ZDR retention & `0700` redacted `kobean exec`. | **`27.24×`** noisy log compression |
| **24 Isolated v3 Roles** | Every role declares `when_to_use`, `workspace_mode`, `reads`, `writes`, `forbidden`, `escalates_to`; `explorer` is shell-quarantined. | **`0`** write-glob collisions |
| **Self-Proving Security** | `kobean hook pre-tool` (`exit 2`), offline `kobean shield` (injection, `@latest`, MCP traps, secrets), `freeze`, and `pr-receipt`. | **`6/6`** attack recall · **`0`** FPs |
| **Federated Memory** | Domain `glossary:` + 2-tier `memory index` + `kobean evolve` (`>= 2`-repo IP firewall, zero-token graduation). | **`3.65×`** index compression · **`0%`** leak |
| **Minimalist UI & Atlas** | Domain-driven `DESIGN.md`, `kobean ui check`, Computed DOM Finish Gate, and `ATLAS-SVG` editorial linting. | **`4/4`** UI/SVG defect catch |
| **Multi-Host Native** | One source of truth for **Antigravity, Gemini CLI, Claude Code, and Codex**—plus opt-in `kobean roles export` & `kobean mcp sync`. | **`0`** runtime npm dependencies |

---

## How It Works

Every request enters **`kb-router`**, which picks the lightest budget tier that safely fits your task:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/workflow-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/workflow-light.svg" />
  <img alt="KobeanSkills 3-Tier Routing Workflow: Your Prompt -> kb-router -> Tier A Micro, Tier B Standard, or Tier C Deep with Parallel GSD Waves -> Hard Verify Gates -> Ship with PR Receipt" src="docs/assets/workflow-light.svg" width="100%" />
</picture>

- **Tier A (`Micro`):** Small edits skip spec/plan ceremonies and ship inline with quiet checks.
- **Tier B (`Standard`):** Loads 1 matching role contract + 1 reference + `kobean memory index`.
- **Tier C (`Deep`):** Runs `kb-spec` (glossary + STRIDE) -> `kb-plan` (`.beads/` task graph) -> `kb-build` (parallel GSD Waves + 8-field `input_hash` handoffs) -> `kb-review` -> `kb-ship`.

---

## Just Ask in Plain English

Once initialized, you never need to memorize skill names. Just describe your goal:

| What You Want | Example Prompt | Automatic Pipeline |
| :--- | :--- | :--- |
| **Understand a repo** | *"Onboard this repo and map the core flows"* | `kb-router` -> `explorer` -> `kb-atlas` (`docs/atlas/`) |
| **Build a feature** | *"Add a webhook retry queue with exponential backoff"* | `kb-spec` -> `kb-plan` (`.beads/`) -> `kb-build` (TDD) -> `kb-review` |
| **Design or polish UI** | *"Redesign the settings page cleanly"* | `kb-ui` (`DESIGN.md` + `ui check` + Computed DOM Gate) |
| **Diagnose architecture** | *"Find circular dependencies and god-modules"* | `kb-atlas` (`diagnose` mode + Editorial SVG + `atlas check`) |
| **Fix a bug** | *"Fix the failing auth middleware test"* | `kb-debug` (reproduce -> regression test -> minimal fix) |
| **Review & ship** | *"Review my diff, check security, and open a PR"* | `kb-review` -> `kb-git` (`shield` + `pr-receipt`) -> `kb-ship` |

> Want interactive workflows, live diagrams, and a searchable 112-item explorer? Open the **[Live Docs Portal](https://thienng-it.github.io/KobeanSkills/)** or run `npx github:thienng-it/KobeanSkills docs`.

---

## The Organization

KobeanSkills stays clean by separating **10 progressive-disclosure entry skills** from **24 on-demand v3 role contracts**.

### Opt-In Native Subagent Export (Zero Passive Tax by Default)

Roles stay at **`0` passive tokens** until needed. When you want selected roles available natively inside Claude Code (`.claude/agents/`), Codex (`.codex/agents/`), or Gemini CLI (`.gemini/agents/`), compile them on demand:

```bash
# Export only the roles you invoke frequently (keeps passive prompt lean)
bunx github:thienng-it/KobeanSkills roles export --host all --roles reviewer,security,frontend

# Inspect any role contract or filter by phase
bunx github:thienng-it/KobeanSkills roles build
bunx github:thienng-it/KobeanSkills role architect
```

<details>
<summary><strong>View all 10 Entry Skills (<code>skills/kb-*</code>)</strong></summary>

| Skill | Focus | Primary Roles |
| :--- | :--- | :--- |
| [`kb-router`](skills/kb-router/SKILL.md) | 3-Tier Token Budget routing, glossary, 2-tier memory, ASD-STE100 voice, GSD Waves. | All 24 roles |
| [`kb-spec`](skills/kb-spec/SKILL.md) | Ponytail Ultra existence gate, Socratic glossary grilling, Dual-Layer `spec.md`, STRIDE `threats.md`. | `explorer`, `po`, `threat-modeler` |
| [`kb-plan`](skills/kb-plan/SKILL.md) | Freeze-aware architecture `plan.md`, OpenAPI/DB contracts, `.beads/` wave task graph. | `architect`, `api-designer`, `data-engineer` |
| [`kb-build`](skills/kb-build/SKILL.md) | Red-Green-Refactor TDD, Karpathy Surgical-Diffs, `kobean role verify`, 8-field `input_hash` handoffs. | `backend`, `frontend`, `data-engineer`, `mobile`, `ml-engineer`, `content-architect`, `devops`, `refactorer` |
| [`kb-ui`](skills/kb-ui/SKILL.md) | Domain-driven `DESIGN.md`, Impeccable + Taste-Skill `bold`, `ui check`, Computed DOM Finish Gate. | `ui-ux-designer`, `frontend`, `a11y-auditor` |
| [`kb-atlas`](skills/kb-atlas/SKILL.md) | Business wikis, `diagnose` mode (cycles/god-modules/layer leaks), Editorial SVG, `atlas check`. | `explorer`, `atlas-architect` |
| [`kb-debug`](skills/kb-debug/SKILL.md) | Root-cause reproduction, caller blast-radius check, regression test first, `memory mine`. | `debugger` |
| [`kb-review`](skills/kb-review/SKILL.md) | Two-stage review, `kobean shield`, `betterleaks`, Trail of Bits `fp-check`, 2nd-model check, QA. | `reviewer`, `security`, `supply-chain`, `performance`, `a11y-auditor`, `qa` |
| [`kb-git`](skills/kb-git/SKILL.md) | Branch lifecycle, Conventional Commits, linear rebase, `shield`, commit-bound `pr-receipt`. | `release-manager`, `devops` |
| [`kb-ship`](skills/kb-ship/SKILL.md) | Diátaxis docs, ADRs, CI hardening, `budget`/`shield`/`pr-receipt`, SemVer, rollback plans. | `tech-writer`, `devops`, `release-manager` |

</details>

<details>
<summary><strong>View all 24 Specialist v3 Role Contracts (<code>roles/*.yaml</code>)</strong></summary>

- **Discover & Atlas:** `explorer` *(read-only `flash`)*, `atlas-architect`
- **Spec & Design:** `po`, `threat-modeler`, `ui-ux-designer`
- **Plan & Contracts:** `architect`, `api-designer`, `data-engineer`
- **Build (Parallel `share` workspaces):** `frontend`, `backend`, `content-architect`, `mobile`, `ml-engineer`, `devops`, `refactorer`, `debugger`
- **Verify (Hard Read-Only `research` + QA):** `reviewer`, `security`, `supply-chain`, `performance`, `a11y-auditor`, `qa`
- **Ship & Docs:** `tech-writer`, `release-manager`

</details>

---

## Universal MCP Manager

Stop maintaining 4 incompatible MCP files (`.mcp.json`, `.agents/mcp.json`, `~/.gemini/config/mcp_config.json`, `.codex/config.toml`). Manage **48 vetted connectors** from one file (`.kobean/mcp.json`) with zero-leak `${ENV_VAR}` templates:

```bash
bunx github:thienng-it/KobeanSkills mcp marketplace      # Browse 48 connectors across 9 categories
bunx github:thienng-it/KobeanSkills mcp add postgres     # Add & auto-sync to all 4 agent hosts
bunx github:thienng-it/KobeanSkills mcp add figma-context
bunx github:thienng-it/KobeanSkills mcp sync             # Re-sync anytime
```

<details>
<summary><strong>View all 48 MCP Marketplace Connectors (9 Categories)</strong></summary>

1. **Databases & Storage (10):** `postgres`, `sqlite`, `mysql`, `supabase`, `neon`, `redis`, `mongodb`, `clickhouse`, `pinecone`, `qdrant`
2. **Developer Tools & CI (8):** `github`, `gitlab`, `linear`, `jira`, `docker`, `kubernetes`, `sentry`, `postman`
3. **Web & Testing (4):** `playwright`, `puppeteer`, `chrome-devtools`, `fetch`
4. **Search & Intelligence (5):** `brave-search`, `exa`, `tavily`, `memory`, `arxiv`
5. **Cloud & Big Data (4):** `cloudflare`, `bigquery`, `aws-kb`, `snowflake`
6. **Productivity & Comms (7):** `filesystem`, `slack`, `discord`, `notion`, `google-drive`, `google-maps`, `resend`
7. **Architecture & Diagrams (3):** `drawio`, `deepwiki`, `gitdiagram`
8. **Design & UI (4):** `figma-context`, `agentation`, `shadcn`, `21st-dev`
9. **Agent Optimization & RE (3):** `headroom`, `claude-mem`, `rea`

</details>

---

## CLI Commands

The most-used commands fit on one screen:

```bash
kobean init [--upgrade] [--harness]       # Scaffold .kobean/ (+ optional multi-CLI harness)
kobean harness sync                       # Wire Claude/Codex/Gemini ignore, hooks, search & cache caps
kobean exec -- <cmd>                      # Secret-redacted 0700 log tee (<= 25 diagnostic lines)
kobean budget [--cache-lint | mode <m>]   # Enforce 1,800t cap, cache hygiene & $450/$900 budget zone
kobean shield [--strict]                  # Scan injection, @latest MCPs, pipe-to-shell & secrets
kobean evolve status|propose|graduate     # Cross-repo learning & zero-token code graduation
kobean pr-receipt --markdown              # Generate commit-bound PR evidence receipt
```

<details>
<summary><strong>Full CLI Command Reference (36 Commands)</strong></summary>

| Command | Purpose |
| :--- | :--- |
| `kobean init [--upgrade] [--harness] [--persona <p>]` | Auto-detect stack into `.kobean/project.yaml`, copy `.kobean/bin/kobean.js`, preserve local files, wire all agents. |
| `kobean status` | Show stack, budget zone/ZDR, `mcpSchemaHash`, Beads queue, memory count, and next step. |
| `kobean budget [--max-passive 1800] [--cache-lint]` | Enforce passive cap, `<= 600t` `doctrine-core.md`, and KV-cache prefix hygiene (`CACHE-001..003`). |
| `kobean budget mode [normal\|conserve\|survival]` | Switch `$450 / $900` session-boundary budget mode and `--zdr true\|false` cache policy. |
| `kobean harness <sync\|status>` | Sync `.claudeignore`, `.geminiignore`, `.claude/settings.json`, `.codex/config.toml`, `.gemini/settings.json`. |
| `kobean hook pre-tool [--role <r>]` | Deterministic `PreToolUse` guard (`exit 2` blocks `.env`, `freeze:`, self-mod, `rm -rf`). |
| `kobean exec [--max-lines 25] -- <cmd...>` | Redact secrets, save full log (`0700`/`0600`), return `<= 25` high-signal assertion/stack lines. |
| `kobean evolve <status\|propose\|promote\|graduate>` | Federated `>= 2`-repo memory promotion (`<= 40` zero-sum cap) & Stage 3 zero-token graduation. |
| `kobean shield [--strict]` | Offline AgentShield scanner (bidi/injection, MCP pipe-to-shell, `@latest`, hardcoded secrets). |
| `kobean freeze <list\|add\|remove> [glob]` | Manage immutable `freeze:` globs overriding all 24 roles. |
| `kobean glossary <list\|add\|remove>` | Manage Ubiquitous Language domain nouns in `.kobean/project.yaml`. |
| `kobean pr-receipt [--base <ref>]` | Generate commit-bound `HEAD` SHA + SHA-256 `inputHash` PR evidence table. |
| `kobean role verify <role>` | Verify `git diff` obeys `freeze`, `forbidden`, and `writes` globs. |
| `kobean roles [phase\|name]` | Inspect all 24 v3 roles, filter by phase, or view a role YAML contract. |
| `kobean roles export [--host ...] [--roles ...]` | Opt-in compile roles into `.claude/agents`, `.codex/agents`, or `.gemini/agents`. |
| `kobean ui check [--strict]` | Deterministic a11y (`alt`, `:focus-visible`) & anti-slop UI gate with `DESIGN.md` allowlist. |
| `kobean memory <index\|list\|add\|hit\|mine\|compact>` | 2-tier progressive, confidence-scored (`0.30..1.00`) project memory (`.kobean/memory.yaml`). |
| `kobean atlas check [--editorial]` | Verify `docs/atlas` file:line citations, git drift, and `ATLAS-SVG-001..004` geometry. |
| `kobean atlas pr-check` | Evaluate 3-dot merge-base diff materiality for PR architecture delta diagrams. |
| `kobean mcp [marketplace\|search\|add\|remove\|sync]` | Manage 48 vetted MCP servers across Claude, Gemini, Antigravity, and Codex. |
| `kobean skills [name]` / `kobean playbooks [q]` | Inspect the 10 entry skills or browse 10 engineering playbooks in terminal. |
| `kobean pr-template` / `kobean docs` / `kobean guide` | Scaffold `.github/pull_request_template.md`, open portal, or print cheatsheet. |
| `kobean doctor [--local]` / `kobean install` / `kobean help [cmd]` | Check companion CLIs (`bd`, `betterleaks`, `graphify`), local Ollama/LM Studio models (`--local`), global install, or manuals. |

</details>

---

## Verification & Integrity

Every change in this repository is verified offline with zero external runtime dependencies:

```bash
# Run full CI gate: lint (v3 roles + glob overlap + budget + shield) + 27 tests + 5 evals
npm run check

# Generate a commit-bound PR Evidence Receipt
node bin/kobean.js pr-receipt --markdown

# Scan for credentials or leaks
betterleaks dir . -v
```

<details>
<summary><strong>Repository Layout</strong></summary>

```text
KobeanSkills/
├── bin/kobean.js         # Zero-dep Node CLI (36 commands, 48 pinned MCPs, harness/hook/exec/evolve)
├── doctrine-core.md      # Fast-path binding doctrine (482 / 600 tokens) for Tier A/B turns
├── rules/AGENTS.md       # Always-on engineering rules (24 lines, 550 tokens)
├── skills/kb-*/SKILL.md  # Strictly 10 progressive-disclosure entry skills (<= 1,800t total)
├── roles/*.yaml          # 24 specialist v3 role contracts (0 glob collisions, 0 passive tokens)
├── references/           # Curated checklists (OWASP, WCAG, UI/DOM, Atlas SVG) & stack guides
├── templates/            # Dual-Layer spec/plan, DESIGN.md, project.yaml v2, memory.yaml v2
├── tests/                # 27 zero-dep node:test unit & integration suites
├── evals/                # Empirical scorecard (Context-Bill, Shield, Freeze, UI/SVG, Harness/Evolve)
├── docs/                 # Apple-style GitHub Pages portal (docs/index.html), Atlas & ADRs
├── scripts/              # Portable global installer (install.sh) & CI linter (lint.sh)
├── doctrine.md           # Binding precedence, ASD-STE100, Surgical-Diff, GSD Waves & gates
├── GUIDE.md              # Complete developer playbook & prompt cheatsheet
└── SOURCES.md            # Audited upstream commits, provenance & license ledger
```

</details>

---

<div align="center">

Built on audited patterns from **Spec-Kit**, **Superpowers**, **Beads**, **Ponytail**, **Impeccable**, **Taste-Skill**, **Trail of Bits**, **gstack**, **Caveman**, **Karpathy**, **ECC**, **Open-GSD**, **Archify**, and **Diagram-Design**.

[Doctrine](doctrine.md) · [Developer Guide](GUIDE.md) · [Local Models Guide](docs/local-models.md) · [Upstream Sources & Licenses](SOURCES.md) · [Architecture Atlas](docs/atlas/INDEX.md)

</div>
