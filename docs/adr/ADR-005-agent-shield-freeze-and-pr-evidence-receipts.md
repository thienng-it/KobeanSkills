# ADR-005: Zero-Daemon AgentShield, Freeze Locks & Commit-Bound PR Evidence Receipts

- **Status:** `Accepted`
- **Date:** `2026-12-14`

## Context
As coding agents gain MCP servers, multi-agent role subagents, and automated PR creation, three real-world trust failures emerge (`garrytan/gstack` 254k-command replay & PR receipts, `affaan-m/ecc` AgentShield, `gsd-build/context-packet`):
1. Untrusted repositories or `.kobean/mcp.json` files can smuggle prompt injections, bidirectional Unicode tricks, or `curl | sh` MCP args.
2. Subagents fixing bugs occasionally touch legacy or compliance-locked folders (`migrations/locked/**`, `vendor/**`) that happen to match broad role `writes:` globs (`src/**`).
3. Pull requests opened by agents often contain unchecked or stale markdown checkboxes that are not cryptographically tied to the `HEAD` commit SHA.

## Options Considered
1. **Option A (Chosen — Offline CLI `kobean shield` + `project.yaml` `freeze:` Precedence + Commit-Bound `kobean pr-receipt`):** Build deterministic, zero-dependency static scanners and receipt generators directly into `bin/kobean.js`. Keep heavyweight external daemons (`headroom` proxy, `claude-mem` Bun/SQLite worker, `rea` binary bridge) strictly as opt-in 1-command `kobean mcp` presets.
2. **Option B (Bundle Always-On Background Proxy & Hook Daemon):** Intercept every bash command and LLM call via a local Python/Bun/Go background process. Rejected because background daemons break across OS upgrades, corporate sandboxes, and headless CI environments, violating KobeanSkills' zero-dependency Node `>= 18` portability guarantee.
3. **Option C (Prompt-Only Safety Reminders):** Ask agents nicely not to touch frozen files or run unsafe MCP servers. Rejected because honor-system instructions fail under context rot.

## Decision
We chose **Option A** so every security, immutability, and PR-evidence check runs deterministically in `< 150ms` using Node.js stdlib locally and in GitHub Actions CI.

## Consequences
- **Positive:** `freeze:` globs override all 24 role write globs deterministically; `kobean shield` catches prompt-injection/exec/secret traps offline before `mcp sync` or PR merge; PRs carry verifiable `HEAD`-bound gate receipts.
- **Negative / Trade-offs:** Runtime shell interception remains delegated to the host harness's native permission sandbox (Antigravity / Claude Code / Codex native approvals) complemented by our static `shield` and `role verify` gates.
