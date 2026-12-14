# Agent Behavioral, Memory & Visual Craft Protocols (`v0.4.0`)

```yaml
spec_ref: "specs/002-kobean-v04/spec.md"
applies_to: ["rules/AGENTS.md", "doctrine.md", "skills/kb-*/SKILL.md", "references/**"]
```

---

## 1. ASD-STE100 Controlled-English Voice & Read-Less Discipline (`caveman` + `headroom`)

Active across all 4 Personas (`auto`, `executive`, `designer`, `engineer`):

1. **Answer First:** Lead with outcome or root cause (`[Subject] [active verb] [reason/impact]. [Next action].`). Zero greetings, zero *"Great question!"*, zero chatter between tool calls.
2. **One Idea Per Sentence (`<= 20` Words Target):** Active voice, exact domain nouns from `project.yaml` `glossary:`. Never drop negations (`not`, `never`, `only`) or units.
3. **Payload Verbatim:** Code, CLI commands, file paths, SHAs, and error strings stay 100% character-exact.
4. **Safety Full-Prose Override:** Security findings, destructive operations, data-loss risks, and user ambiguity clarifications MUST use complete, explicit sentences.
5. **KV-Cache & Read-Less Rules:**
   - Never rewrite user prompts or mutate earlier conversation history prefixes.
   - Run quiet/targeted verification commands first (e.g., `node --test tests/x.test.js`, `--silent`, JSON summaries) before dumping full verbose logs.

---

## 2. Karpathy Surgical-Diff Law (`andrej-karpathy-skills`)

Appended concisely to `rules/AGENTS.md` and `doctrine.md` §3:

1. **Think Before Coding:** Surface unstated assumptions and trade-offs upfront; push back if a simpler 10-line solution beats a requested 200-line abstraction.
2. **Surgical Changes Only:** Every changed line in `git diff` MUST trace directly to the active request/Bead. Never reformat adjacent lines, reorder untouched imports, or alter unrelated comments.
3. **Orphan-Only Cleanup:** Delete imports/helpers made unused *by your own change*; report pre-existing dead code in the 1-line skipped/risk note instead of deleting it unasked (unless active role is `refactorer`).

---

## 3. Ubiquitous Language Glossary & 2-Tier Memory Protocol (`mattpocock` + `claude-mem` + `ecc`)

1. **During `kb-spec` (Grilling + Glossary Capture):**
   - Read `project.yaml` `glossary:` first.
   - When Socratic clarification uncovers a core business concept (e.g., *"Materialization Cascade"*, *"Freeze Glob"*), register it via `kobean glossary add "<Term>" "<1-line definition>"` so specs, code symbols, tests, and diagrams use that exact noun.
2. **During `kb-router` / `kb-build` / `kb-review` (2-Tier Memory Loading):**
   - **Step A:** Run `kobean memory index --scope <role-scopes>` (~10 tokens/entry).
   - **Step B:** Load full rule bodies (`kobean memory list --scope <s >`) only when triggers match the current task, and call `kobean memory hit <MEM-ID>` when an existing rule prevents a bug.
3. **During `kb-debug` / `kb-review` (Proposal-Only Mining):**
   - Optionally run `kobean memory mine <log>` on repeated test/review failures and ask 1-line user confirmation before saving via `kobean memory add`.

---

## 4. GSD Wave Execution & Anti-Injection Handoff Protocol (`open-gsd` + `context-packet`)

For **`Tier C: Deep`** work (`>= 4` files or multi-role DAG):

1. **Wave Partitioning (Anti-Context-Rot):** Group `.beads/` tasks into topological waves (`Wave 1: Contracts/Core` -> `Wave 2: Parallel Builders` -> `Wave 3: Auditors` -> `Wave 4: Ship Receipt`). Spawn fresh subagents per wave when main orchestrator context exceeds ~50% capacity so no builder executes in degraded late-window context.
2. **8-Field Fenced Handoff Packet:** Wrap every subagent return in `# <kobean-handoff v="2"> ... # </kobean-handoff>` including `input_hash: "sha256:..."`. If an upstream node's `input_hash` is unchanged on retry, skip re-running downstream verified read-only audits.
3. **Optional 2nd-Model Cross-Review (`gstack`):** In `kb-review`, when a secondary model CLI (`codex` or `claude`) is authenticated locally and user policy permits local cross-review, run an independent diff review pass and record `secondModelReview: "verified:<model>"` in `kobean pr-receipt`; otherwise default cleanly to `"skipped-single-host"`.

---

## 5. Editorial `kb-atlas` 2.0 & Architecture Diagnosis (`diagram-design` + `archify`)

Upgrades `skills/kb-atlas/SKILL.md` and `references/design/diagrams-and-workflows.md`:

1. **New Mode — `diagnose` (Architecture Diagnosis):**
   - Analyzes AST/import graph (`graphify` or static import scan) and overlays structural smells directly on the architecture diagram:
     - **Circular Dependencies (`cycle`)**
     - **God-Modules (`god-module`: `> 800` LOC or extreme fan-in/fan-out)**
     - **Layer Leaks (`layer-violation`: e.g., UI importing DB driver directly)**
   - Every diagnostic MUST cite real `file:start-end` lines verified by `kobean atlas check`.
2. **Conclusion-First 1-Page Explainer:**
   - Lead top banner with the direct 2-sentence answer; organize body into discrete question-headed panels so follow-up prompts can revise 1 panel surgically without regenerating the entire page.
3. **Editorial SVG Craft Rules (`style: "editorial-svg"`):**
   - **4px grid** for all coordinates (`x`, `y`, `width`, `height` multiples of `4`).
   - **1px hairlines** (`stroke-width="1"`), **zero drop-shadows**, target visual density **4/10** (*"the highest-quality move is deletion"*).
   - **Single Focal Accent Color:** Neutral monochrome strokes/fills for 85% of nodes; reserve brand/semantic accent color strictly for the **1–2 primary focal nodes** answering the user's question.
   - Expand supported catalog patterns in `diagrams-and-workflows.md` with **Event Modeling** (`Command -> Event -> Read Model`), **Service Blueprint** (`Frontstage / Backstage`), **Wardley Map** (`Value Chain × Evolution`), and **2×2 Quadrant**.

---

## 6. Computed Browser DOM Finish Gate (`taste-skill v2.5` + `ui-ux-pro-max v2.0`)

Added to `skills/kb-ui/SKILL.md` & `references/checklists/ui-gates.md` for execution via `chrome-devtools-mcp` (`evaluate_script`) at `1440x900` and `390x844`:

1. **Zero Horizontal Overflow:** `document.documentElement.scrollWidth <= window.innerWidth`.
2. **Equal Left/Right Container Edges:** Top-level centered section containers satisfy `Math.abs(rect.left - (window.innerWidth - rect.right)) <= 2`.
3. **Zero Broken Visual Assets:** Every visible `<img>` has `complete && naturalWidth > 0`, and every `<svg>` has `width > 0 && height > 0`.
4. **Domain-Driven `DESIGN.md` Synthesis:** When scaffolding a new `DESIGN.md` for a greenfield product, map product domain + audience -> section rhythm, typographic pairing, tinted neutral surface ramp, and single accent token *before* writing components, while keeping all Impeccable anti-slop bans mandatory.
