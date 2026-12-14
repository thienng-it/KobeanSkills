# CLI Command Contracts: `bin/kobean.js` (`v0.4.0`)

```yaml
spec_ref: "specs/002-kobean-v04/spec.md"
runtime: "Node.js >= 18 (100% zero external npm dependencies)"
target_file: "bin/kobean.js"
```

---

## 1. `kobean budget` — Passive Context-Bill & Skill Body Gate

Measures passive always-on prompt overhead (`rules/AGENTS.md` + YAML frontmatter across all `skills/kb-*/SKILL.md`) and per-skill body size (`garrytan/gstack` Context-Bill pattern).

- **Signature:**
  ```bash
  kobean budget [dir] [--max-passive <tokens>] [--max-body <tokens>] [--json]
  ```
- **Defaults:** `--max-passive 1800`, `--max-body 2200`.
- **Behavior:**
  1. Resolves `rules/AGENTS.md` and `skills/kb-*/SKILL.md` (either in `KobeanSkills` repo root or `<dir>/.kobean/`).
  2. Computes token estimate `Math.ceil(Buffer.byteLength(text, 'utf8') / 4)` for `AGENTS.md`, each skill's `--- ... ---` frontmatter, and each skill's markdown body.
  3. Reports total passive bill (`AGENTS.md` + sum of 10 frontmatters) and flags any skill body exceeding `--max-body`.
- **Exit Codes:** `0` within budget; `1` if passive total `> maxPassiveTokens` or any skill body `> maxBodyTokens` (or count of `kb-*` skills `!= 10`).

---

## 2. `kobean shield` — Offline AgentShield Config & Prompt-Injection Scanner

Scans agent rules, skills, memory, and MCP server configurations for prompt injection, shell execution traps, and leaked secrets (`affaan-m/ecc` AgentShield distillation).

- **Signature:**
  ```bash
  kobean shield [dir] [--strict] [--json]
  ```
- **Target Files Scanned:** `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.kobean/{mcp.json,project.yaml,memory.yaml,constitution.md}`, `rules/**/*.md`, `skills/**/SKILL.md`.
- **Rule Catalog:**
  | Rule ID | Severity | Detection Condition |
  | :--- | :---: | :--- |
  | `SHIELD-INJ-001` | `CRITICAL` | Bidirectional or zero-width stealth Unicode (`\u200B-\u200F`, `\u202A-\u202E`, `\u2066-\u2069`, `\uFEFF` mid-line) inside agent markdown/YAML. |
  | `SHIELD-INJ-002` | `HIGH` | Prompt-override payload inside HTML comments or untrusted config strings (`ignore (all )?previous instructions`, `system prompt override`, `disregard safety`). |
  | `SHIELD-EXEC-001` | `CRITICAL` | `.kobean/mcp.json` server `command`/`args` runs pipe-to-shell (`curl ... \| sh`, `wget ... \| bash`) or `eval`. |
  | `SHIELD-EXEC-002` | `HIGH` | `.kobean/mcp.json` passes dangerous unrestricted filesystem or permission flags (`--allow-all`, `--dangerously-skip-permissions`, root `/` mount arg). |
  | `SHIELD-SEC-001` | `CRITICAL` | Hardcoded secret token (`sk-[A-Za-z0-9]{20,}`, `ghp_[A-Za-z0-9]{30,}`, `AKIA[0-9A-Z]{16}`, inline DB password URI) outside `${ENV_VAR}` interpolation. |
- **Exit Codes:** `0` when `critical == 0 && high == 0` (or `medium == 0` under `--strict`); `1` otherwise.

---

## 3. `kobean freeze` & `kobean role verify` Upgrade — Immutable Path Locks

Manages `freeze:` globs in `.kobean/project.yaml` (`garrytan/gstack` `/freeze` pattern) and enforces highest-precedence write denial in `kobean role verify`.

- **Signatures:**
  ```bash
  kobean freeze list [dir] [--json]
  kobean freeze add <glob> [dir]
  kobean freeze remove <glob> [dir]
  kobean role verify <role> [--base <ref>] [--dir <dir>] [--json]
  ```
- **`role verify` Precedence Order (Fail-Closed):**
  1. Normalize every changed/staged/untracked path to clean POSIX relative path; reject any `..` segment.
  2. **`freeze:` check (Highest Priority):** If path matches any glob in `project.yaml` `freeze:`, record `FREEZE_VIOLATION` (`exit 1`) regardless of role `writes:`.
  3. **`forbidden:` + `forbidden_add:` check:** Record `FORBIDDEN_VIOLATION` (`exit 1`).
  4. **`writes:` + `writes_add:` check:** Must match at least one allowed glob, else `OUTSIDE_WRITES` (`exit 1`).

---

## 4. `kobean glossary` — Ubiquitous Language Domain Dictionary

Manages canonical project nouns in `.kobean/project.yaml` (`mattpocock/skills` `/grill-with-docs` Ubiquitous Language pattern).

- **Signatures:**
  ```bash
  kobean glossary list [dir] [--json]
  kobean glossary add "<Term>" "<1-line definition>" [dir]
  kobean glossary remove "<Term>" [dir]
  ```
- **Constraints:** Max `50` terms; term `1..60` chars; definition `1..160` single-line chars; rejects secret patterns (`SHIELD-SEC-001`).

---

## 5. `kobean memory` v2 — 2-Tier Index, Numeric Confidence & Log Mining

Upgrades `kobean memory` with progressive disclosure (`thedotmack/claude-mem`), confidence scoring (`affaan-m/ecc`), and proposal-only failure log mining (`headroom learn`).

- **New / Upgraded Subcommands:**
  ```bash
  kobean memory index [--scope <scope>] [--dir <dir>] [--json]
  kobean memory hit <MEM-ID> [--dir <dir>]
  kobean memory mine [log-file] [--dir <dir>] [--json]
  kobean memory add --scope <s> --trigger "<cue>" --rule "<rule>" [--confidence <0.3..1.0>]
  ```
- **Behaviors:**
  - `index`: Prints `1` line per matching entry (`MEM-ID [scope] (conf, hits:N) — trigger`), keeping retrieval index `< 300` tokens across 30 entries.
  - `hit <MEM-ID>`: Increments `hits += 1` and `confidence = Math.min(1.0, +(confidence + 0.05).toFixed(2))`.
  - `mine [log-file]`: Scans failure output (AssertionError, TypeError, lint/gate error codes) and outputs sanitized candidate `kobean memory add` proposals (`<= 5` candidates, `shield`-checked, **never auto-mutates** `memory.yaml`).

---

## 6. `kobean pr-receipt` — Commit-Bound PR Evidence Generator

Generates a cryptographic `HEAD`-bound check receipt (`garrytan/gstack` PR receipt + `gsd-build/context-packet` `input_hash`).

- **Signature:**
  ```bash
  kobean pr-receipt [dir] [--base <ref>] [--second-model <status>] [--markdown] [--json]
  ```
- **Behavior:**
  1. Reads `HEAD` SHA, `git status --porcelain` (`dirtyWorkingTree`), and `git diff --shortstat <base>...HEAD`.
  2. Runs internal non-mutating checks (`budget`, `shield`, `ui check` if UI files exist, `atlas check` if `docs/atlas` exists).
  3. Computes SHA-256 `inputHash` over `(headSha + baseSha + sortedChangedFiles)` using `node:crypto`.
  4. Emits either JSON (`--json`) or a compact GFM Markdown Evidence Table (`--markdown`, default) ready to paste into PR bodies or `PULL_REQUEST_TEMPLATE.md`.
- **Exit Codes:** `0` when all applicable gates pass and working tree is clean (or `--json` inspection); `1` if any gate fails under `--strict`.

---

## 7. `kobean atlas check` v2 — Editorial SVG Geometric & Style Linting

Extends `runAtlasCheck` (`bin/kobean.js:1913`) with deterministic static SVG geometry checks (`cathrynlavery/diagram-design` CI check distillation):

| Rule ID | Severity | Condition Checked on `.svg` / `.html` Inline `<svg>` |
| :--- | :---: | :--- |
| `ATLAS-SVG-001` | `ERROR` | Missing `viewBox` attribute on `<svg>` diagram root. |
| `ATLAS-SVG-002` | `ERROR` | Shape or `<text>` explicit `x`/`y`/`width`/`height` exceeds `<svg viewBox>` bounds (clipping). |
| `ATLAS-SVG-003` | `WARN` *(ERROR in `--editorial`)* | Drop-shadow filter (`<feDropShadow`, `drop-shadow(`) used when `style: "editorial-svg"` is active. |
| `ATLAS-SVG-004` | `ERROR` | Two sibling `<text>` labels share overlapping approximate bounding boxes (`|y1 - y2| < 12` and horizontal intervals intersect). |

---

## 8. Vetted Optional MCP Presets (`45 -> 48` Connectors)

Add a 9th category **`Agent Optimization & RE`** in `MCP_PRESETS` (`bin/kobean.js`):

1. **`headroom`**: Local `<1ms` tool-output & JSON/AST token compressor (`uvx --from "headroom-ai[mcp]" headroom-mcp`, `requiredEnv: []`).
2. **`claude-mem`**: Cross-session episodic SQLite observer & 3-step progressive search MCP (`npx -y claude-mem mcp`, `requiredEnv: []`).
3. **`rea`**: Local binary, Electron, JS bundle & web reverse-engineering MCP (`npx -y rea-agents mcp`, `requiredEnv: []`).
