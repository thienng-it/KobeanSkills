---
name: kb-atlas
description: >-
  Codebase-to-diagrams, business-logic workflows, C4 architecture maps, guided
  codemaps, PR architecture deltas, and interactive HTML explainers with
  Dual-Layer Persona outputs and commit-pinned citations.
---

# `kb-atlas` — Codebase Intelligence, Business Workflows & Visual Diagrams

Distilled from **Archify** (`tt-a1i/archify` — 10-type diagram router, instrument design system, commit-pinned source provenance, Semantic Passport, `archify-pr`), **DeepWiki-Open** (`AsyncFuncAI/deepwiki-open`), **Understand-Anything**, **PocketFlow Tutorial**, **CodeWiki**, **Visual-Explainer**, **Litho** (C4), **Floorplan**, **CodeBoarding**, and **drawio-skill**.

## Active Roles Loaded by This Skill
- [`~/.kobean/roles/explorer.yaml`](../../roles/explorer.yaml) *(Layer 1 fast `graphify` AST scout when `graphify-out/` is missing)*
- [`~/.kobean/roles/atlas-architect.yaml`](../../roles/atlas-architect.yaml) *(primary `pro` role owning `docs/atlas/**` & `docs/architecture/**`)*

---

## Step 1: Select Mode, Persona & Read Craft References

1. Read `.kobean/project.yaml` for the active `persona` (`auto` | `executive` | `designer` | `engineer`) and read `references/design/diagrams-and-workflows.md` + `references/checklists/atlas-quality.md`.
2. Classify the user's request into one of four modes:

| Mode | Trigger Examples | Primary Outputs |
| :--- | :--- | :--- |
| **`wiki` / `domain`** | "Document all business logic & features", "Generate a living codebase wiki", "Explain how this app works" | `docs/atlas/INDEX.md`, `docs/atlas/atlas.json`, prerequisite-ordered domain chapters (`docs/atlas/domains/*.md`), optional `docs/atlas/index.html` |
| **`diagram` / `flow`** | "Draw the system architecture / ERD / state machine / checkout sequence", "Make an interactive HTML diagram" | Validated Mermaid/D2 Markdown or self-contained `docs/atlas/<slug>.html` (from `templates/atlas-explainer.html`) or `.drawio` via `drawio` MCP |
| **`codemap` / `explainer`** | "Trace how a refund works end-to-end", "Create a 1-page visual explainer of feature X" | Step-numbered execution trace (`docs/atlas/codemaps/<slug>.md` or 1-page interactive `docs/atlas/<slug>.html`) |
| **`pr-delta`** | "Visualize this PR / git diff", "Show architectural impact of my branch" | 3-dot merge-base change-marked diagram (`ADDED`/`MODIFIED`/`REMOVED`) gated by `kobean atlas pr-check` |

### Dual-Layer Persona + Machine Schema Calibration
Emit every Markdown/HTML atlas artifact with **both** a top Machine Schema header (`atlas.json` / YAML frontmatter with `headSha`, `mode`, `persona`, `nodes`, `sources`) and a **Layer 1 Human View** matched to `persona`:
- **`auto`:** 5 plain-English business bullets + `<= 12`-node Business Flow (`flowchart LR`).
- **`executive`:** Customer Journey / Decision Flow with zero AST/framework jargon; collapse technical citations under `<details>`.
- **`designer`:** Screen State Machine (`stateDiagram-v2`) highlighting user states and `DESIGN.md` touchpoints.
- **`engineer`:** Sequence / C4 Component / ERD (`<= 15` nodes) with inline `file:start-end` links and `EXTRACTED`/`INFERRED` edge tags.

---

## Step 2: Establish Deterministic Structural Truth (Zero Hallucination)

Never invent components or edges from directory names or README prose alone:
1. **Freeze Git Identity:** Run `git rev-parse HEAD` (40-char SHA) and `git status --short`. Record the SHA in `docs/atlas/atlas.json`; explicitly disclose uncommitted paths rather than attributing them to `HEAD`.
2. **AST & Artifact Graph First:**
   - Check `graphify-out/graph.json` and `graphify-out/GRAPH_REPORT.md`. If missing and `graphify` is installed, run `graphify` (or dispatch `explorer` on `flash`) to extract deterministic AST communities and god-nodes.
   - Inspect non-code architectural artifacts alongside source code: SQL/Drizzle/Prisma schemas, OpenAPI/GraphQL/Protobuf contracts, queue/cron registrations, `Dockerfile`, and CI workflows.
3. **Trace Actual Call Sites & Ownership:** Read exact entry points, middleware, domain rules, state transitions, error/rollback branches, and persistence writers with real 1-based line numbers. Tag direct AST/call/schema edges `EXTRACTED` and dynamic/config wiring `INFERRED`.

---

## Step 3: Execute by Mode & Codebase Scale

### A. `wiki` / `domain` Mode (Business Logic & Living Atlas)
1. **Ban Folder Mirrors:** Extract **5–12 Core Business Capabilities / Abstractions** ordered by topological prerequisite dependency.
2. **Scale-Adaptive Orchestration:**
   - `< 20k LOC` or `< 3` domains: Execute inline (Level 1) or with a single `atlas-architect` subagent (Level 2).
   - `>= 20k LOC` or `>= 3` subsystems: Escalate to **Level 3 (`run_workflow`)** bottom-up recursive synthesis (fan out leaf domain pages, fan in `INDEX.md` + `atlas.json`).
3. **Incremental Refresh:** When `docs/atlas/atlas.json` exists, run `kobean atlas check` first and regenerate **only stale pages**.

### B. `diagram` / `flow` & `codemap` / `explainer` Modes
1. Pick the exact mode from the **10-Mode Diagram Router** (`c4-architecture`, `workflow`, `sequence`, `dataflow`, `lifecycle`, `erd`, `class`, `tree`, `timeline`, `waterfall`).
2. Enforce the **15-Node Cognitive Cap** per canvas; split denser systems into Overview + linked drilldowns.
3. For interactive HTML explainers (`docs/atlas/<slug>.html`), start from `templates/atlas-explainer.html`, populate `<script id="atlas-manifest" type="application/json">` (nodes, edges with `EXTRACTED`/`INFERRED`, Flow Trace steps, `sources: [{path, line, end_line}]`), and wire Dark/Light/Blueprint instrument tokens.
4. For editable `.drawio` diagrams, use `kobean mcp add drawio` when configured.

### C. `pr-delta` Mode (Material Pull Request Visuals)
1. Run `kobean atlas pr-check --json` (or `git merge-base origin/main HEAD`).
2. Respect the **Materiality Filter**: stay silent on trivial (<40-line single-file, docs/test/lockfile-only) diffs unless explicitly requested.
3. Draw a merged-superset view with 1 hop of unchanged context and `ADDED` (emerald), `MODIFIED` (amber), `REMOVED` (rose) pinned to `baseSha...headSha`. Report blast radius and counts only—never stamp `SAFE` or `MERGEABLE`.

---

## Step 4: Mandatory 3-Gate Verification Before Delivery

1. **Deterministic Citation & Drift Gate:** Run `kobean atlas check` and fix every missing file or out-of-bounds line range until exit `0`.
2. **Reader-Answer Check:** Answer the user's question by reading *only* the rendered diagram arrows and labels; repair any reversed arrow or unlabeled branch.
3. **Live Visual QA Gate (`chrome-devtools-mcp`):** For any HTML/SVG artifact, open in `chrome-devtools-mcp`, test Dark and Light themes at `1440px` and `768px`, and verify 0 console errors, 0 label overlaps, and working Semantic Passport / Flow Trace interactions.

## Required Output Footer
Return clickable links to generated `docs/atlas/` artifacts, the `kobean atlas check` result, a 1–2 line Ponytail note, and the **Next-Action Compass**:

> **Next Compass:** Explore `docs/atlas/INDEX.md` or run `kobean status` · *Alt:* Run `kb-atlas` in `pr-delta` mode before opening a PR.
