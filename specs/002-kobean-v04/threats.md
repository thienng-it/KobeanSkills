# Threat Model: KobeanSkills v0.4 — AgentShield, Freeze Locks, Packet Integrity & MCP Presets

```yaml
spec_ref: "specs/002-kobean-v04/spec.md"
owner: "threat-modeler"
methodology: "STRIDE + DREAD (1-10) + Trail of Bits Sharp-Edges / Fail-Closed"
date: "2026-12-14"
```

---

## 1. Trust Boundaries & Attack Surfaces

1. **TB-01 — Untrusted Agent Instructions & Skill/Rule Markdown:** Cloned third-party repositories may contain hidden prompt-injection payloads inside `AGENTS.md`, `CLAUDE.md`, `.kobean/constitution.md`, or `SKILL.md` comments/unicode characters designed to hijack coding agents.
2. **TB-02 — MCP Configuration & Subprocess Spawning (`.kobean/mcp.json`):** Malicious or misconfigured MCP server definitions can execute arbitrary shell payloads (`sh -c "curl ... | sh"`), leak plaintext API tokens into committed configs, or pass `--allow-all` / root filesystem mounts.
3. **TB-03 — Role & Freeze Write-Boundary Enforcement (`kobean role verify`):** Subagents modifying files in a repository could attempt path normalization tricks (`./legacy/../legacy/auth.ts`, symlinks, or untracked new files) to bypass `freeze:` or `forbidden:` globs.
4. **TB-04 — Subagent-to-Orchestrator Handoff Packets & Log Mining:** Untrusted log output fed into `kobean memory mine` or subagent handoff packets could inject rogue instructions into `.kobean/memory.yaml` or spoof gate pass receipts.

---

## 2. STRIDE & DREAD Threat Matrix

| ID | STRIDE | Threat Scenario | DREAD (Avg) | Fail-Closed Mitigation | Verification Test |
| :- | :--- | :--- | :---: | :--- | :--- |
| **T-01** | **Tampering / Elevation** | Hidden prompt injection (HTML comments `<!-- ignore previous -->`, bidirectional/zero-width Unicode `U+200B..U+200F`, `U+202A..U+202E`) embedded in repo rules, skills, or `.kobean/memory.yaml`. | **8.2** (High) | `kobean shield` scans all markdown rules/skills and `.kobean/*.yaml` for bidi/zero-width codepoints, hidden override directives, and exfiltration URLs (`SHIELD-INJ-001..003`). | `tests/budget-and-shield.test.js` |
| **T-02** | **Elevation of Privilege** | Malicious `.kobean/mcp.json` entry executes shell pipelines (`bash -c`, `curl \| sh`, `eval`, unpinned remote URLs) or exposes root `/` filesystem scope when `kobean mcp sync` distributes configs to 4 agents. | **8.6** (Critical) | `kobean shield` inspects `mcpServers.*.command` & `args` for shell-exec wrappers, pipe-to-shell, and root `/` filesystem args (`SHIELD-EXEC-001..003`); `kobean mcp sync` warns/blocks on `CRITICAL` findings in `--strict` mode. | `tests/budget-and-shield.test.js` |
| **T-03** | **Information Disclosure** | Hardcoded API keys (`sk-`, `ghp_`, `AKIA`, `eyJ...` JWTs, inline `postgresql://user:pass@`) committed inside `.kobean/mcp.json`, `project.yaml`, or `memory.yaml` instead of `${ENV_VAR}` placeholders. | **8.4** (High) | `kobean shield` flags literal credential patterns outside `${...}` placeholders (`SHIELD-SEC-001`); `kobean memory add` & `mine` reject entries matching secret regexes. | `tests/budget-and-shield.test.js` |
| **T-04** | **Tampering** | A build subagent modifies a protected path listed in `project.yaml` `freeze:` (e.g., `migrations/locked/**` or `src/auth/core/**`) that overlaps its default `roles/<role>.yaml` `writes:` glob, or uses `./` / `..` / untracked files. | **7.6** (High) | `kobean role verify` normalizes POSIX paths, includes tracked + staged + untracked files, and evaluates **`freeze:` globs with highest precedence** (`freeze` overrides `writes` and `writes_add`). | `tests/glossary-freeze-receipt.test.js` |
| **T-05** | **Repudiation / Spoofing** | PR description claims tests and gates passed on an older commit after subsequent unverified edits were pushed, or subagent packet spoofs stale upstream context. | **6.8** (Med) | `kobean pr-receipt` binds every gate execution directly to the current 40-char `git rev-parse HEAD` + tree dirty flag (`dirty: true` marks receipt `UNVERIFIED-DIRTY`), and handoff packets compute a deterministic SHA-256 `input_hash`. | `tests/glossary-freeze-receipt.test.js` |
| **T-06** | **Tampering (Memory Poisoning)** | `kobean memory mine` ingests attacker-controlled stack traces or test output and silently writes poisoned instructions into `.kobean/memory.yaml`. | **7.4** (High) | `kobean memory mine` is **proposal-only** (never auto-writes to `memory.yaml` without `--apply` or explicit user confirmation), strips ANSI/control chars, enforces `<= 200` char cap, and runs `shield` injection checks on proposed rules. | `tests/glossary-freeze-receipt.test.js` |

---

## 3. Mandatory Security Invariants

1. **Air-Gap Continuity:** Zero executable `.js`/`.py`/`.sh` files may ever exist inside `skills/`, `roles/`, `references/`, or `templates/` (enforced by `scripts/lint.sh`).
2. **Fail-Closed Precedence:** In `kobean role verify`, evaluation order is strictly `freeze` (deny) -> `forbidden` + `forbidden_add` (deny) -> `writes` + `writes_add` (allow) -> default **deny**.
3. **Zero Silent Network Calls:** `kobean budget`, `kobean shield`, `kobean pr-receipt`, `kobean glossary`, `kobean freeze`, and `kobean atlas check` run 100% offline with zero telemetry.
