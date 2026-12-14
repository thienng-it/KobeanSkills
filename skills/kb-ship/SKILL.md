---
name: kb-ship
description: >-
  Release readiness, Diataxis documentation, ADR authoring, CI/CD hardening,
  changelog generation, and rollback planning with kobean status, budget,
  shield, ui check, and commit-bound kobean pr-receipt.
---

# `kb-ship` — Documentation, CI/CD & Release Management

Distilled from **Addy Osmani** (`shipping-and-launch`, `git-workflow-and-versioning`, `documentation-and-adrs`, `ci-cd-and-automation`), **Anthropic Skills** (`doc-coauthoring`), **Diátaxis**, **Trail of Bits** (`agentic-actions-auditor`), and **Superpowers** (`finishing-a-development-branch`).

## Active Roles Loaded by This Skill
- [`~/.kobean/roles/tech-writer.yaml`](../../roles/tech-writer.yaml) *(README, Diátaxis docs, ADRs)*
- [`~/.kobean/roles/devops.yaml`](../../roles/devops.yaml) *(CI/CD, Docker, deployment safety)*
- [`~/.kobean/roles/release-manager.yaml`](../../roles/release-manager.yaml) *(pre-release gates, SemVer, `CHANGELOG.md`, rollback note)*

---

## Procedure

### 1. Pre-Ship Verification Gate
Before cutting docs or a release, verify all gates in this turn:
1. **Organization Health, Context-Bill & AgentShield:** Run `kobean status`, **`kobean budget`** (`<= 1,800` passive tokens, `<= 2,200` tokens/skill body), and **`kobean shield`** (`0` critical/high prompt-injection, unsafe MCP exec, or secret findings).
2. **Beads Queue Clean:** If `.beads/` exists, run `bd ready --json` and `bd list --json` to confirm no P1 blocker issues remain open for the current milestone.
3. **Security & Tests Green:** Confirm [`kb-review`](../kb-review/SKILL.md) passed (`betterleaks dir . -v` = 0 findings, test suites green).
4. **UI Gate (When UI Changed):** If frontend/UI files (`.tsx`, `.jsx`, `.html`, `.vue`, `.svelte`, `.css`) changed in the release scope, run `kobean ui check --strict` and confirm exit `0`.
5. **Living Atlas Freshness (If Present):** If `docs/atlas/atlas.json` exists, run `kobean atlas check` (add `--editorial` for editorial SVGs) and refresh stale pages via [`kb-atlas`](../kb-atlas/SKILL.md).
6. Read `references/checklists/release.md` (from `.kobean/` or `~/.kobean/`).

### 2. Documentation & ADRs (`tech-writer` Role)
1. Read `roles/tech-writer.yaml` and `references/checklists/release.md` (Section 3: Diátaxis).
2. Update only documentation sections affected by the change (`README.md`, `docs/guides/**`, `docs/adr/**`; leave deep system wikis/diagrams in `docs/atlas/**` to [`kb-atlas`](../kb-atlas/SKILL.md)):
   - Keep **Tutorials**, **How-To Guides**, **Reference tables** (CLI flags, env vars, endpoints), and **Explanation/ADRs** cleanly separated.
3. **Reader-Test Loop (`doc-coauthoring`):** Verify that every command, file path, and environment variable named in `README.md` or `docs/` actually exists in the repository.

### 3. CI/CD & Deployment Hardening (`devops` Role — If Applicable)
If `.github/workflows/**`, `Dockerfile*`, or `infra/**` are part of the ship scope:
1. Read `roles/devops.yaml`.
2. Audit workflows for Trail of Bits `agentic-actions-auditor` rules: pin third-party actions to commit SHAs, use minimal `permissions:`, and never interpolate `${{ github.event.* }}` untrusted inputs directly inside `run:` shell scripts.

### 4. Changelog, Version Bump, PR Evidence Receipt & Rollback Plan (`release-manager` Role)
1. Inspect commits since the last tag (`git log <last-tag>..HEAD --oneline` or `git log -n 20 --oneline`).
2. Determine Semantic Version bump (`MAJOR`, `MINOR`, `PATCH`) from Conventional Commits.
3. Update `CHANGELOG.md` under **Added / Changed / Fixed / Security / Breaking Changes**.
4. **Commit-Bound Release Receipt (`kobean pr-receipt`):** Generate the cryptographic `HEAD`-bound evidence block via `kobean pr-receipt --markdown` (passing `--second-model verified:<model>` when 2nd-model cross-review ran) and attach it to the release PR / release notes.
5. Document the **Rollback Plan** in the release summary (exact git revert/tag target + whether `migrations/` are reversible or expand-only; use full explicit sentences for any destructive rollback risk).

## Safety Rule
Never run `git push --force`, publish to a public registry (`npm publish`), or deploy to production without explicit user confirmation in the chat turn.

> **Next Compass:** Run `kb-git` to open the release PR or tag the commit · *Alt:* Run `kobean memory compact` if `.kobean/memory.yaml` is nearing capacity.
