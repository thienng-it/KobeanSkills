# KobeanSkills (`v0.4.0`)

A universal engineering skill distribution and multi-role agent orchestrator natively supporting **Gemini CLI & Antigravity**, **Claude CLI (Claude Code)**, and **Codex CLI**.

KobeanSkills distills the highest-signal patterns from modern agent ecosystems—**Spec-Kit**, **Superpowers**, **Beads**, **Ponytail**, **Impeccable**, **Taste-Skill**, **Trail of Bits**, **gstack**, **Caveman (ASD-STE100)**, **Karpathy Surgical-Diff**, **Matt Pocock Glossary**, **ECC AgentShield**, **Open-GSD**, **Archify**, and **Diagram-Design**—into a **100% zero-dependency, daemon-free Node.js** architecture:

- **10 Entry Skills (`<= 1,800t` Context-Bill Cap):** Enforced in CI by `kobean budget` (`1,185 / 1,800` passive tokens) so your agent never suffers skill bloat.
- **24 Specialist Role Contracts:** Strict YAML ownership enforced by `kobean role verify` (`freeze:` -> `forbidden:` -> `writes:`), circuit breakers, and 8-field `input_hash` handoffs.
- **Trust, Shield & Self-Proving PRs:** Offline `kobean shield` prompt-injection/MCP/secret scanner, immutable `kobean freeze` locks, and commit-bound `kobean pr-receipt` evidence tables.
- **Ubiquitous Glossary & 2-Tier Memory:** Domain nouns (`kobean glossary`) + confidence-scored `kobean memory index|hit|mine` (`3.65x` token compression, `<= 30` rules).
- **Minimalist UI & Editorial Atlas 2.0:** `DESIGN.md` + `optical-motion.md` + `kobean ui check` + Computed DOM Finish Gate, plus `kb-atlas` `diagnose` mode and `ATLAS-SVG-001..004` geometric linting.
- **Empirical Verification:** `16/16` zero-dep `node:test` suites + `4/4` seeded `evals/run-evals.js` benchmarks (`npm run check`).

---

## Quick Setup: No Cloning Required

Any developer can install KobeanSkills into their existing repository using **one command without cloning this repo**:

### Option 1: Via `bunx` or `npx` (Instant Zero-Clone Setup)

Run from the root of any repository (works immediately on any new machine via GitHub):

```bash
# Using Bun (Fastest ~50ms startup):
bunx github:thienng-it/KobeanSkills init
# (Or shorthand when published: bunx kobean-skills init)

# Or using Node/npx (Universal, pre-installed everywhere):
npx github:thienng-it/KobeanSkills init
# (Or shorthand when published: npx kobean-skills init)

# Verify companion CLI tools:
bunx github:thienng-it/KobeanSkills doctor
```

### Option 2: Via `curl` (Zero dependencies — Works for Python, Go, Rust, etc.)

Run from the root of any repository:

```bash
curl -fsSL https://raw.githubusercontent.com/thienng-it/KobeanSkills/main/setup.sh | bash
```

### Option 3: Via Docker (Zero host tools needed)

Run in any project using Docker:

```bash
docker run --rm -v "$(pwd):/workspace" ghcr.io/thienng-it/kobean-skills:latest kobean init
```

### What these single commands do:
1. Unpacks all 10 entry skills, 24 role contracts, stack & diagram references, templates, and doctrine into **`.kobean/`** in your repository.
2. Automatically configures **Gemini CLI / Antigravity** (`.agents/` & `GEMINI.md`), **Claude CLI** (`.claude/` & `CLAUDE.md`), and **Codex CLI** (`.codex/` & `AGENTS.md`) discovery.
3. Leaves zero extra files or git bloat. Simply commit `.kobean/` to Git to share with your team.

---

## Local & Machine-Wide Setup Options

If you have already cloned KobeanSkills locally or want a machine-wide global installation:

```bash
# Apply to current project from a local clone:
~/Developer/KobeanSkills/init.sh

# Install globally across all repositories on your Mac (~/.gemini, ~/.claude, & ~/.codex):
~/Developer/KobeanSkills/scripts/install.sh
```

| Command | Description |
| :--- | :--- |
| `npx kobean-skills init [--upgrade] [--persona <p>]` | Auto-detect stack into `.kobean/project.yaml`, preserve local memory/MCPs, and wire all agents. |
| `npx kobean-skills status` | 1-screen org compass showing stack, persona, Beads queue, memory count, and next step. |
| `npx kobean-skills budget [--max-passive 1800]` | Enforce passive Context-Bill token ceiling (`<= 1,800t`) across `AGENTS.md` + 10 skill frontmatters. |
| `npx kobean-skills shield [--strict]` | Offline AgentShield scanner for stealth prompt injection, MCP pipe-to-shell traps, and hardcoded secrets. |
| `npx kobean-skills freeze <list\|add\|remove> [glob]` | Manage immutable `freeze:` globs in `.kobean/project.yaml` overriding all 24 roles. |
| `npx kobean-skills glossary <list\|add\|remove>` | Manage Ubiquitous Language domain nouns in `.kobean/project.yaml` so human and AI share exact terms. |
| `npx kobean-skills pr-receipt [--base <ref>]` | Generate commit-bound `HEAD` SHA + SHA-256 `inputHash` + gate evidence receipt for Pull Requests. |
| `npx kobean-skills role verify <role>` | Deterministically verify `git diff` obeys `freeze`, `forbidden`, and role `writes` globs. |
| `npx kobean-skills ui check [--strict] [--url <u >]` | Deterministic accessibility (`alt`, `:focus-visible`) & anti-slop UI gate with `DESIGN.md` allowlisting. |
| `npx kobean-skills memory <index\|list\|add\|hit\|mine\|compact>` | Manage 2-tier progressive, confidence-scored (`0.30..1.00`) project rules (`.kobean/memory.yaml`). |
| `npx kobean-skills help [cmd]` | Context-aware manual for any command (e.g. `init`, `mcp`, `skills`, `doctor`). |
| `npx kobean-skills skills [name]` | Terminal inspector for all 10 entry skills; `kobean skill <name>` prints runbook. |
| `npx kobean-skills roles [phase]` | Terminal inspector for 24 specialist roles; `kobean role <name>` prints YAML. |
| `npx kobean-skills playbooks [q]` | Browse 10 engineering playbooks; `kobean playbook <name>` extracts playbook. |
| `npx kobean-skills atlas check [--editorial]` | Deterministically verify `docs/atlas` file:line citations, git drift, and Editorial SVG geometry (`ATLAS-SVG-001..004`). |
| `npx kobean-skills atlas pr-check` | Evaluate 3-dot merge-base diff materiality for PR architecture delta diagrams. |
| `npx kobean-skills mcp` | Inspect configured MCP connectors, agent sync status, and environment variables. |
| `npx kobean-skills mcp marketplace [category]` | Browse 48 vetted MCP connectors across 9 categories (including `Design & UI` and `Agent Optimization & RE`). |
| `npx kobean-skills mcp search <query>` | Search marketplace connectors by keyword, technology, or provider (e.g. `figma`, `shadcn`). |
| `npx kobean-skills mcp add <name>` | Add a vetted or custom MCP connector and auto-sync across all 4 agent files. |
| `npx kobean-skills mcp sync` | Synchronize `.kobean/mcp.json` across Claude Code, Gemini CLI, Antigravity, and Codex. |
| `npx kobean-skills pr-template` | Scaffold clean, elegant GitHub PR template (`.github/pull_request_template.md`). |
| `npx kobean-skills docs` | Opens the interactive visual documentation site in your browser. |
| `npx kobean-skills guide` | Prints the complete developer playbook and prompt cheatsheet in terminal. |
| `npx kobean-skills doctor` | Verify status of companion CLI tools (`bd`, `betterleaks`, `graphify`) and MCP servers. |
| `npx kobean-skills install` | Machine-wide global installation into `~/.gemini`, `~/.claude`, and `~/.codex`. |
| `./scripts/install.sh --uninstall` | Cleanly removes all global symlinks and plugin registrations. |

---

## Universal Cross-Agent MCP & Connectors Manager

Different AI tools store Model Context Protocol (MCP) servers in incompatible locations and formats:
- **Claude Code:** `.mcp.json` (JSON `mcpServers`)
- **Antigravity & Gemini CLI:** `.agents/mcp.json` & `~/.gemini/config/mcp_config.json`
- **OpenAI Codex:** `.codex/config.toml` & `~/.codex/config.toml` (TOML `[mcp_servers.<name>]`)

KobeanSkills eliminates config drift by establishing a single source of truth in **`.kobean/mcp.json`** and providing a built-in catalog of **48 pre-vetted connectors**:

```bash
# 1. Browse 48 connectors across 9 categories in the Marketplace directory:
bunx kobean-skills mcp marketplace

# 2. Search for any connector (e.g. database, drawio, supabase, linear):
bunx kobean-skills mcp search database

# 3. Add connectors in one command (auto-syncs to all agents):
bunx kobean-skills mcp add postgres      # PostgreSQL database query engine
bunx kobean-skills mcp add supabase      # Supabase tables, auth & storage
bunx kobean-skills mcp add github        # PRs, issues, commits, branches
bunx kobean-skills mcp add drawio        # Editable draw.io live architecture canvas
bunx kobean-skills mcp add playwright    # Headless browser testing & UI automation
bunx kobean-skills mcp add docker        # Container & compose lifecycle manager

# 4. Synchronize across Claude, Gemini, Antigravity, and Codex:
bunx kobean-skills mcp sync
```

### Marketplace Categories
1. **Databases & Storage (10):** `postgres`, `sqlite`, `mysql`, `supabase`, `neon`, `redis`, `mongodb`, `clickhouse`, `pinecone`, `qdrant`
2. **Developer Tools & CI (8):** `github`, `gitlab`, `linear`, `jira`, `docker`, `kubernetes`, `sentry`, `postman`
3. **Web & Testing (4):** `playwright`, `puppeteer`, `chrome-devtools`, `fetch`
4. **Search & Intelligence (5):** `brave-search`, `exa`, `tavily`, `memory`, `arxiv`
5. **Cloud & Big Data (4):** `cloudflare`, `bigquery`, `aws-kb`, `snowflake`
6. **Productivity & Comms (7):** `filesystem`, `slack`, `discord`, `notion`, `google-drive`, `google-maps`, `resend`
7. **Architecture & Diagrams (3):** `drawio`, `deepwiki`, `gitdiagram`
8. **Design & UI (4):** `figma-context`, `agentation`, `shadcn`, `21st-dev`
9. **Agent Optimization & RE (3):** `headroom`, `claude-mem`, `rea`

### Zero-Leak Credential Safety
KobeanSkills preserves `${ENV_VAR}` template references in all generated configs. Your API keys (`GITHUB_TOKEN`, `DATABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) are read securely from your environment or `.env` at runtime and are **never committed to Git in plaintext**. Kobean's `doctor` and `mcp list` audit missing variables automatically.

---

## Documentation & Developer Playbooks

KobeanSkills provides an **interactive documentation page** at [`docs/index.html`](docs/index.html) (viewable locally by running `npx kobean-skills docs` or hosted via GitHub Pages) with an interactive 24-role matrix filter, architecture diagrams, and pipeline tabs.

For quick reference in the terminal, see [GUIDE.md](GUIDE.md) (or run `npx kobean-skills guide`).

| Intent | Example Prompt | Pipeline Flow |
| :--- | :--- | :--- |
| **Repository Orientation** | `"Onboard this repo"` | `kb-router` &rarr; `explorer` (`graphify` &rarr; `CONTEXT.md`) |
| **Diagrams, Workflows & Deep Wiki** | `"Document all business logic and draw interactive workflow diagrams"` | `kb-atlas` (`atlas-architect`, `graphify` AST, `docs/atlas/`, `kobean atlas check`, `chrome-devtools-mcp`) |
| **Feature Development** | `"Build a webhook retry queue with backoff"` | `kb-spec` &rarr; `kb-plan` (`.beads/`) &rarr; `kb-build` (TDD + Ponytail) &rarr; `kb-review` |
| **Interface Design & Polish** | `"Redesign the dashboard"` *(or `"Build bold landing page"`)* | `kb-ui` (Impeccable / Taste-Skill + `chrome-devtools-mcp`) |
| **Root-Cause Debugging** | `"Fix the failing auth middleware test"` | `kb-debug` (Reproduce &rarr; Blast check &rarr; Regression test &rarr; Minimal fix) |
| **Verification & Security** | `"Review current diff and check security"` | `kb-review` (`betterleaks`, Trail of Bits AppSec, Ponytail bloat check, QA test gate) |
| **Git & Pull Requests** | `"Create branch, rebase on main, and open PR"` | `kb-git` (Branch lifecycle, Conventional Commits, rebase master/main, PR templates) |
| **Release & Documentation** | `"Prepare release and update docs"` | `kb-ship` (Diátaxis docs, CI hardening, SemVer `CHANGELOG.md`, rollback plan) |

---

## Architecture

### Entry Skills (`skills/`)

| Skill | Primary Focus | Active Roles Loaded on Demand |
| :--- | :--- | :--- |
| [`kb-router`](skills/kb-router/SKILL.md) | 3-Tier Token Budget routing, `glossary` + 2-tier `memory index`, ASD-STE100 voice, and GSD Waves. | All 24 roles |
| [`kb-atlas`](skills/kb-atlas/SKILL.md) | Business wikis, Architecture Diagnosis (`diagnose`), Editorial SVG (`4px`/`1px`/`0`-shadow), Conclusion-First explainers, and `ATLAS-SVG-*` checks. | `explorer`, `atlas-architect` |
| [`kb-spec`](skills/kb-spec/SKILL.md) | Ponytail Ultra gate, Socratic grilling + Ubiquitous Language `glossary:` capture, Dual-Layer `spec.md`, and STRIDE `threats.md`. | `explorer`, `po`, `threat-modeler` |
| [`kb-plan`](skills/kb-plan/SKILL.md) | Architecture planning, `freeze:`-aware role contracts, data models, and dependency-ordered `.beads/` waves. | `architect`, `api-designer`, `data-engineer` |
| [`kb-build`](skills/kb-build/SKILL.md) | Red-Green-Refactor TDD, Karpathy Surgical-Diffs, `kobean role verify` (`freeze:` precedence), and 8-field `input_hash` handoffs. | `data-engineer`, `backend`, `frontend`, `content-architect`, `mobile`, `ml-engineer`, `devops`, `refactorer` |
| [`kb-ui`](skills/kb-ui/SKILL.md) | Domain-driven `DESIGN.md` synthesis, Impeccable + Taste-Skill `bold`, `kobean ui check`, and Computed DOM Finish Gate. | `ui-ux-designer`, `frontend`, `a11y-auditor` |
| [`kb-review`](skills/kb-review/SKILL.md) | Differential review, `kobean shield`, `betterleaks`, Trail of Bits `fp-check`, optional 2nd-model cross-review, and QA gates. | `reviewer`, `security`, `supply-chain`, `performance`, `a11y-auditor`, `qa` |
| [`kb-debug`](skills/kb-debug/SKILL.md) | Systematic reproduction, caller blast-radius tracing, regression test first, and proposal-only `kobean memory mine`. | `debugger` |
| [`kb-git`](skills/kb-git/SKILL.md) | Branch lifecycle, Conventional Commits, linear rebase, `kobean shield`, and commit-bound `kobean pr-receipt`. | `release-manager`, `devops` |
| [`kb-ship`](skills/kb-ship/SKILL.md) | Diátaxis docs, ADRs, CI hardening, `kobean budget`/`shield`/`pr-receipt`, SemVer changelogs, and rollback runbooks. | `tech-writer`, `devops`, `release-manager` |

### Specialist Roles (`roles/`)

Each role is defined in a strict YAML contract declaring write permissions, forbidden paths, allowed tooling, model tiers, and completion criteria:

- **Discovery, Atlas & Specification:** `explorer`, `atlas-architect`, `po`, `threat-modeler`
- **Architecture & Schema:** `architect`, `api-designer`, `data-engineer`
- **Engineering & Implementation:** `frontend`, `content-architect`, `backend`, `mobile`, `ml-engineer`, `devops`, `refactorer`, `debugger`
- **Quality & Security Gates:** `reviewer`, `security`, `supply-chain`, `performance`, `a11y-auditor`, `qa`
- **Documentation & Release:** `tech-writer`, `release-manager`

---

## Repository Structure

```text
KobeanSkills/
├── doctrine.md              # Binding precedence, ASD-STE100, Surgical-Diff, GSD Waves & gates
├── DESIGN.md                # Visual identity tokens & geometry contract
├── plugin.json              # Antigravity plugin manifest
├── package.json             # Zero-dep npm manifest (v0.4.0: lint, test, eval, check)
├── bin/
│   └── kobean.js            # Zero-dep Node CLI (30 commands, 48 MCP presets)
├── rules/
│   └── AGENTS.md            # Always-on rules (24 lines, ~550 tokens)
├── skills/                  # Strictly 10 public entry skills (<= 1,800t passive bill)
│   └── kb-*/SKILL.md
├── roles/                   # 24 specialist role contracts (*.yaml)
├── references/              # Curated checklists (OWASP, WCAG, UI/DOM gates, Atlas SVG) & stacks
├── templates/               # Dual-Layer spec/plan, DESIGN.md, project.yaml v2, memory.yaml v2
├── tests/                   # 16 zero-dep node:test unit & integration suites
├── evals/                   # Empirical benchmark harness (Context-Bill, Shield, Freeze, UI/SVG)
├── specs/                   # Architecture blueprints (001-kobean-org-v2, 002-kobean-v04)
├── docs/                    # Interactive GitHub Pages portal (docs/index.html) & ADRs (001–005)
├── scripts/
│   ├── install.sh           # Portable global installer (Antigravity, Claude, Codex)
│   └── lint.sh              # Schema, real glob overlap, Context-Bill & AgentShield CI linter
└── SOURCES.md               # Audited upstream commits, provenance & license ledger
```

---

## Verification & Integrity

The repository enforces deterministic quality, passive token budget, security, and empirical benchmarks with zero external dependencies:

```bash
# Run full CI gate: lint (glob overlap + budget + shield) + 16 node:test suites + 4 empirical evals
npm run check

# Generate a commit-bound PR Evidence Receipt
node bin/kobean.js pr-receipt --markdown

# Scan for credentials or leaks
betterleaks dir . -v
```

For license details and upstream source provenance, refer to [SOURCES.md](SOURCES.md). Operational doctrine and precedence standards are defined in [doctrine.md](doctrine.md).
