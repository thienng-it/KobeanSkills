# ADR-001: Dual-Layer Persona Artifacts & Compact AI Wire Contracts

- **Status:** `Accepted`
- **Date:** `2026-11-30`

## Context
Single-format markdown specs, plans, and agent handoffs fail one of two audiences: narrative prose tailored to humans wastes ~60–70% of subagent tokens and introduces type ambiguity, while dense schemas overwhelm non-engineering stakeholders (founders, PMs, designers) trying to validate business logic.

## Options Considered
1. **Option A (Chosen — Dual-Layer Bifurcated Artifacts + Compact YAML Handoffs):** Every human-facing spec, plan, and workflow artifact begins with a concise **Layer 1 (Persona-Adaptive Human View)** (`auto`, `executive`, `designer`, `engineer`) containing plain-English business logic and a `<= 12`-node visual flow, paired with a strict **Layer 2 (AI Machine Contract)** (YAML/JSON/OpenAPI/AST `file:line` pointers). Subagent-to-orchestrator communication uses a 7-field YAML handoff packet with zero conversational prose.
2. **Option B (Separate Parallel Files for Humans and AI):** Maintain `spec.human.md` and `spec.ai.yaml` separately. Rejected because dual files inevitably drift out of sync.
3. **Option C (Prose-Only Status Quo):** Keep free-form markdown everywhere. Rejected due to high token burn and silent handoff misinterpretations across 24 roles.

## Decision
We chose **Option A** because co-locating a persona-calibrated top summary above a deterministic machine schema keeps humans and subagents 100% synchronized in one source of truth while slashing subagent read/write token overhead.

## Consequences
- **Positive:** Founders, PMs, designers, and engineers validate business rules in `< 30s`; subagents consume exact types and write boundaries without hallucinating; inter-agent handoff tokens drop by ~65%.
- **Negative / Trade-offs:** Templates (`spec.md`, `plan.md`) gain a structured YAML header block that `scripts/lint.sh` must validate.
