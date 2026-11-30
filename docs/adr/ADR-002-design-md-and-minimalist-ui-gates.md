# ADR-002: `DESIGN.md` + `PRODUCT.md` Separation & Deterministic UI Gates

- **Status:** `Accepted`
- **Date:** `2026-11-30`

## Context
The open-source agent ecosystem has converged on `DESIGN.md` (`google-labs-code/design.md`, `VoltAgent/awesome-design-md`, Stitch) for visual tokens, typography, geometry, and motion, while KobeanSkills v0.2 mixed brand voice, audience, and visual tokens inside `PRODUCT.md` and relied purely on prompt instructions without a deterministic CLI gate like `kobean atlas check`.

## Options Considered
1. **Option A (Chosen — Dual-File Separation + Progressive Optical/Motion Reference + `kobean ui check`):** Adopt `DESIGN.md` as the primary visual identity & token contract, retain `PRODUCT.md` for optional domain/audience/copy voice, isolate ~30 universal optical & motion math laws into `references/design/optical-motion.md`, add 4 opt-in `Design & UI` MCP presets (`figma-context`, `agentation`, `shadcn`, `21st-dev`), and enforce objective accessibility/anti-slop invariants via `kobean ui check`.
2. **Option B (Deprecate `PRODUCT.md` Completely):** Force business copy and domain context into `DESIGN.md`. Rejected because it breaks compatibility with external drop-in `DESIGN.md` presets (`awesome-design-md`).
3. **Option C (Prompt-Only UI Rules Without CLI Gate):** Keep rules purely in `kb-ui/SKILL.md`. Rejected because LLMs frequently skip `:focus-visible`, `alt` attributes, or anti-slop checks without deterministic verification.

## Decision
We chose **Option A** because separating visual tokens (`DESIGN.md`) from product voice (`PRODUCT.md`) gives immediate plug-and-play compatibility with the broader `DESIGN.md` ecosystem while `kobean ui check` guarantees objective WCAG and anti-slop baselines with zero false-positive lock-in.

## Consequences
- **Positive:** Users can drop any community `DESIGN.md` into their repo; `kb-ui` produces noticeably calmer, optically aligned interfaces; objective UI defects fail fast via CLI.
- **Negative / Trade-offs:** `kobean ui check` must strictly separate **Hard Errors** (objective WCAG/markup bugs) from **Soft Warnings** (heuristic palette checks, allowlisted by `DESIGN.md`) to prevent false-positive friction.
