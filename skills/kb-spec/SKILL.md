---
name: kb-spec
description: >-
  Requirements specification, Socratic clarification, Ubiquitous Language
  glossary capture, Ponytail Ultra check, and STRIDE threat modeling. Produces
  Dual-Layer specs/NNN-<slug>/spec.md and conditional specs/NNN-<slug>/threats.md.
---

# `kb-spec` — Dual-Layer Specification & Threat Modeling

Distilled from **GitHub Spec-Kit** (`specify`, `clarify`, `constitution`), **Superpowers** (`brainstorming`), **Ponytail** (`ultra` existence check), **OpenSpec** (brownfield deltas), and **STRIDE-GPT / Trail of Bits** (`threat-modeler`).

## Active Roles Loaded by This Skill
- [`~/.kobean/roles/explorer.yaml`](../../roles/explorer.yaml) *(if `CONTEXT.md` is missing on an existing repo)*
- [`~/.kobean/roles/po.yaml`](../../roles/po.yaml) *(primary)*
- [`~/.kobean/roles/threat-modeler.yaml`](../../roles/threat-modeler.yaml) *(triggered when feature touches Auth, Payments, PII, External APIs, or Secrets)*

---

## Procedure

### 1. Codebase Orientation, Persona, Glossary & Constitution Check
1. Read `.kobean/project.yaml` to load the active `persona` (`auto` | `executive` | `designer` | `engineer`), `concise` mode, `freeze:` protected paths, and canonical `glossary:` Ubiquitous Language nouns.
2. If the repository is non-trivial and neither `CONTEXT.md` nor `graphify-out/GRAPH_REPORT.md` exists, run `graphify` or dispatch `explorer` (`flash`) to produce `CONTEXT.md`.
3. Check `.kobean/constitution.md`; if missing on a multi-feature project, initialize from `templates/constitution.md`.

### 2. Ponytail Ultra Gate ("Should This Exist?")
Before drafting a spec, answer these three questions in 3 concise bullets:
1. **What breaks or hurts if we don't build this?**
2. **Does the codebase, platform, or an installed library already solve 80% of this?**
3. **What part of the request is speculative bloat that we should cut right now?**

If the entire request can be solved by a 3-line config or existing feature, tell the user and stop before writing a spec.

### 3. Socratic Clarification & Ubiquitous Language Capture (`brainstorming` + `glossary`)
- Do **not** guess on ambiguous scope, permissions, data retention, or error states.
- Ask at most **1 to 4 high-impact questions** at a time using `ask_question` with concrete options and a `(Recommended)` default first (use full explicit sentences per ASD-STE100 Safety Override).
- **Ubiquitous Language Capture:** Whenever Socratic grilling uncovers or locks down a core domain concept, persist it immediately via:
  ```bash
  kobean glossary add "<Term>" "<1-line plain-English definition>"
  ```
  Use those exact `glossary:` nouns consistently across `spec.md`, `plan.md`, code symbols, tests, and `kb-atlas` diagrams.

### 4. Write Dual-Layer `specs/NNN-<slug>/spec.md`
Use `.kobean/templates/spec.md` (or `~/.kobean/templates/spec.md`) and emit **both layers**:
1. **Machine Contract Header (Layer 2 Top Block):** Structured YAML (`spec_id`, `status`, `mode`, `persona`, `owners`, `security_boundary`, `scenarios`) so downstream subagents can parse scope without re-reading prose.
2. **Layer 1 — Persona-Calibrated Human Summary (Max 12–15 Lines):**
   - `auto` *(Default)*: 5 plain-English business bullets (Goal, Happy Path, Edge Cases, Risk, Next Step) + `<= 12`-node Business Flow (`flowchart LR`).
   - `executive`: Outcome-led value, business rules, failure recovery, scope cuts (zero AST/framework jargon); collapse technical details in `<details>`.
   - `designer`: User states (`loading`, `empty`, `error`, `populated`), screen rhythm, `DESIGN.md` token impact, WCAG notes + `stateDiagram-v2`.
   - `engineer`: Invariants, blast radius, latency/concurrency trade-offs, test assertions + inline contracts.
3. **Layer 2 — Technical Scenarios & Deltas:**
   - Number sequentially (`specs/001-user-auth/spec.md`).
   - Write prioritized **Given / When / Then** scenarios (`P1`, `P2`) and brownfield **Delta Summary** (`ADDED`, `MODIFIED`, `REMOVED`).
   - Explicitly mark **Security / Trust Boundary** (`Yes` or `No`).

### 5. Conditional Threat Model (`specs/NNN-<slug>/threats.md`)
If the feature touches authentication, authorization, billing/payments, PII, file uploads, webhooks, or external credentials:
1. Load `roles/threat-modeler.yaml` and `references/checklists/owasp.md`.
2. Generate `specs/NNN-<slug>/threats.md` from `templates/threats.md` covering STRIDE, DREAD scores, fail-closed defaults, and IDOR checks.

## Verification & Handoff
- Confirm `specs/NNN-<slug>/spec.md` has zero `TODO` or `[NEEDS CLARIFICATION]` placeholders.
- Ask the user to approve the spec (or proceed directly to [`kb-plan`](../kb-plan/SKILL.md) if end-to-end build was requested).

> **Next Compass:** Run `kb-plan` to generate `plan.md` & `.beads/` tasks · *Alt:* Refine acceptance scenarios or threat mitigations first.
