# ADR-004: Passive Context-Bill Budget Gate & ASD-STE100 Controlled-English Voice

- **Status:** `Accepted`
- **Date:** `2026-12-14`

## Context
Large multi-skill agent repositories (`ECC` with 328 skills, `BMAD` modules) suffer from severe **passive context taxation**: every top-level skill frontmatter and global rule file loads into the LLM context window on turn 1 before any work starts. Meanwhile, empirical benchmarks (`garrytan/gstack` Context-Bill CI, `juliusbrussee/caveman`, Adobe Research `CAVEWOMAN`, and `headroomlabs-ai/headroom` `CacheAligner`) demonstrated two critical findings:
1. Cutting passive frontmatter to a tight Core-10 reduces session startup overhead by ~75% without losing capability.
2. Output verbosity drops 25–35% using **ASD-STE100** (Simplified Technical English) without degrading reasoning quality—whereas rewriting the *user's* prompt in broken grammar harms accuracy and mutating historical turns busts provider KV prompt caches.

## Options Considered
1. **Option A (Chosen — Hard Context-Bill CI Gate + ASD-STE100 Default + Optional `concise: ultra`):** Keep strictly **10 `kb-*` entry skills**, enforce a deterministic passive budget (`<= 1,800` tokens for `rules/AGENTS.md` + all 10 `SKILL.md` frontmatters) via `kobean budget` and `scripts/lint.sh`, adopt ASD-STE100 crisp active prose across all personas (with mandatory full-sentence override on security/irreversible warnings), and recommend KV-cache-safe quiet test runners (`--silent` / summary blocks).
2. **Option B (Expand to 40+ Specialized Top-Level Skills):** Rejected because passive startup tokens scale linearly with top-level skills and cause routing collisions across Claude Code, Codex, and Antigravity.
3. **Option C (Default Broken-Grammar "Caveman Speak" Everywhere):** Rejected because pidgin grammar degrades executive/designer deliverables (`Persona` Layer 1) while saving only ~3% more tokens than crisp controlled English.

## Decision
We chose **Option A** to guarantee permanent O(1) passive startup cost (`<= 1,800` tokens) and 25–35% leaner responses while maintaining executive-grade clarity and KV-cache prefix stability.

## Consequences
- **Positive:** Zero skill-bloat creep in future PRs (`scripts/lint.sh` fails if passive tokens exceed `1,800`); faster, cheaper multi-turn sessions; high readability for Founders, PMs, Designers, and Engineers.
- **Negative / Trade-offs:** New capabilities (`diagnose`, `shield`, `glossary`, `pr-receipt`) must be integrated cleanly as sub-modes of the existing 10 `kb-*` skills and progressive `references/` files rather than adding top-level skill folders.
