---
name: kb-atlas
description: >-
  Codebase-to-diagrams, Architecture Diagnosis (cycles/god-modules/layer leaks),
  Editorial SVG craft, Conclusion-First 1-page explainers, C4 maps, PR deltas,
  and commit-pinned citations verified by kobean atlas check.
---

# `kb-atlas` — Codebase Intelligence, Architecture Diagnosis & Editorial Diagrams

Distilled from **Archify** (`tt-a1i/archify`), **Diagram-Design** (`cathrynlavery/diagram-design`), **DeepWiki-Open**, **Understand-Anything**, **PocketFlow**, **CodeWiki**, **Visual-Explainer**, **Litho** (C4), **Floorplan**, **CodeBoarding**, and **drawio-skill**.

## Active Roles Loaded by This Skill
- [`~/.kobean/roles/explorer.yaml`](../../roles/explorer.yaml) *(Layer 1 fast `graphify` AST scout when `graphify-out/` is missing)*
- [`~/.kobean/roles/atlas-architect.yaml`](../../roles/atlas-architect.yaml) *(primary `pro` role owning `docs/atlas/**` & `docs/architecture/**`)*

---

## Step 1: Select Mode, Persona & Read Craft References

1. Read `.kobean/project.yaml` (`persona`, `glossary:` Ubiquitous Language nouns) plus `references/design/diagrams-and-workflows.md` and `references/checklists/atlas-quality.md`.
2. Classify the request into one of five modes:

| Mode | Trigger Examples | Primary Outputs |
| :--- | :--- | :--- |
| **`wiki` / `domain`** | "Document business logic & features", "Generate a living codebase wiki" | `docs/atlas/INDEX.md`, `docs/atlas/atlas.json`, prerequisite-ordered `docs/atlas/domains/*.md`, optional `index.html` |
| **`diagram` / `flow`** | "Draw system architecture / ERD / Wardley map / Service Blueprint / Editorial SVG" | Mermaid/D2 Markdown, **Editorial SVG** (`style: "editorial-svg"`), `docs/atlas/<slug>.html`, or `.drawio` via `drawio` MCP |
| **`codemap` / `explainer`** | "Trace refund flow end-to-end", "Create a 1-page visual explainer of feature X" | **Conclusion-First 1-Page Explainer** (2-sentence answer banner + 1 panel per sub-question in `docs/atlas/<slug>.html` or `codemaps/<slug>.md`) |
| **`diagnose`** | "Diagnose architecture smells", "Find circular dependencies, god-modules, or layer leaks" | Smell-overlaid diagram + `docs/atlas/atlas.json` (`version: 2`, `diagnostics[]` citing `cycle`, `god-module`, `layer-violation` with `file:start-end`) |
| **`pr-delta`** | "Visualize this PR / git diff", "Show architectural impact of my branch" | 3-dot merge-base diagram (`ADDED`/`MODIFIED`/`REMOVED`) gated by `kobean atlas pr-check` |

### Dual-Layer Persona + Machine Schema Calibration
Emit every artifact with **both** a top Machine Schema header (`atlas.json` / YAML frontmatter with `headSha`, `mode`, `style`, `persona`, `nodes`, `sources`) and a **Layer 1 Human View** matched to `persona`:
- **`auto`:** 5 plain-English business bullets + `<= 12`-node Business Flow (`flowchart LR`).
- **`executive`:** Customer Journey / Decision Flow with zero AST jargon; collapse citations under `<details>`.
- **`designer`:** Screen State Machine (`stateDiagram-v2`) highlighting user states and `DESIGN.md` touchpoints.
- **`engineer`:** Sequence / C4 Component / ERD (`<= 15` nodes) with inline `file:start-end` links and `EXTRACTED`/`INFERRED` edge tags.

---

## Step 2: Establish Deterministic Structural Truth (Zero Hallucination)

1. **Freeze Git Identity:** Run `git rev-parse HEAD` (40-char SHA) and `git status --short`. Pin `headSha` in `docs/atlas/atlas.json`; disclose dirty paths explicitly.
2. **AST & Artifact Graph First:** Read `graphify-out/graph.json` & `GRAPH_REPORT.md` (or run `graphify` / `explorer` on `flash` if missing). Inspect SQL/Drizzle/Prisma schemas, OpenAPI/GraphQL/Protobuf contracts, queues/crons, `Dockerfile`, and CI workflows alongside code.
3. **Trace Call Sites & Provenance:** Read actual entry points, middleware, domain invariants, error/rollback branches, and persistence writers with 1-based line ranges. Tag direct AST/call/schema edges `EXTRACTED` and dynamic/config wiring `INFERRED`.

---

## Step 3: Execute by Mode & Codebase Scale

### A. `wiki` / `domain` Mode
- Extract **5–12 Core Business Capabilities** in topological prerequisite order (never folder mirrors).
- Scale: `< 20k LOC` inline or 1 `atlas-architect` subagent; `>= 20k LOC` or `>= 3` subsystems via **Level 3 (`run_workflow`)** fan-out/fan-in. When `atlas.json` exists, run `kobean atlas check` first and regenerate **only stale pages**.

### B. `diagram` / `flow`, `editorial-svg` & `codemap` / `explainer` Modes
1. Select from the **14-Mode Router** (`c4-architecture`, `workflow`, `sequence`, `dataflow`, `lifecycle`, `erd`, `class`, `tree`, `timeline`, `waterfall`, `event-modeling`, `service-blueprint`, `wardley-map`, `quadrant-2x2`) using `project.yaml` `glossary:` nouns.
2. Cap every canvas at **`<= 15` primary nodes** (split denser graphs into Overview + linked drilldowns).
3. **Conclusion-First 1-Page Explainer:** Open with a 2-sentence direct answer banner; structure the body into **1 discrete panel per sub-question** so follow-up prompts revise 1 panel surgically.
4. **Editorial SVG Style (`style: "editorial-svg"`):** Snap all coordinates to a **`4px` grid** inside an explicit `viewBox`, use **`1px` hairlines** (`stroke-width="1"`), **`0` drop-shadows**, **`4/10` target density**, and **`1` focal accent color** reserved for the 1–2 primary focal nodes (~85% monochrome context).
5. For interactive HTML explainers, start from `templates/atlas-explainer.html` (`<script id="atlas-manifest" type="application/json">`); for `.drawio`, use `kobean mcp add drawio`.

### C. `diagnose` Mode (Architecture Diagnosis)
- Inspect `graphify` AST/import graph or static imports to detect **`cycle`** (circular dependencies), **`god-module`** (`> 800` LOC or extreme fan-in/fan-out), **`layer-violation`** (e.g., UI importing DB driver), and **`orphan-export`**.
- Populate `docs/atlas/atlas.json` `diagnostics[]` (`id`, `kind`, `severity`, `summary`, `sources: [{ path, line, end_line }]`) and overlay smells on the diagram.

### D. `pr-delta` Mode
- Run `kobean atlas pr-check --json` (`git merge-base origin/main HEAD`). Stay silent on trivial (<40-line single-file, docs/test/lockfile-only) diffs unless requested. Render 1-hop context with `ADDED` (emerald), `MODIFIED` (amber), `REMOVED` (rose); never issue `SAFE`/`MERGEABLE` verdicts.

---

## Step 4: Mandatory 3-Gate Verification Before Delivery

1. **Deterministic Citation, Smell & SVG Geometry Gate:** Run `kobean atlas check` (add `--editorial` when `style: "editorial-svg"` is active) until exit `0` (`0` broken `file:start-end` or `diagnostics[].sources` bounds; `0` `ATLAS-SVG-001..004` `viewBox`, clipping, zero-shadow, or text-overlap errors).
2. **Reader-Answer Check:** Answer the user's question reading *only* rendered arrows and labels; fix reversed or unlabeled edges.
3. **Live Visual QA Gate (`chrome-devtools-mcp`):** Verify HTML/SVG in Dark and Light themes at `1440px` and `768px` (`0` console errors, `0` label overlaps, interactive Semantic Passport / Flow Trace).

## Required Output Footer
Return clickable links to `docs/atlas/` artifacts, `kobean atlas check` status, 1–2 Ponytail skipped/risk lines, and the **Next-Action Compass**:

> **Next Compass:** Explore `docs/atlas/INDEX.md` or run `kobean status` · *Alt:* Run `kb-atlas` in `diagnose` or `pr-delta` mode.
