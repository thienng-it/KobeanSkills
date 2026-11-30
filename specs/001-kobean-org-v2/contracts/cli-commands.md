# CLI & MCP Contracts — `bin/kobean.js` v0.3

```yaml
# === AI MACHINE CONTRACT (LAYER 2 HEADER) ===
artifact: "specs/001-kobean-org-v2/contracts/cli-commands.md"
binary: "bin/kobean.js"
runtime_constraint: "Node.js >= 18 stdlib ONLY (fs, path, os, child_process) — zero external npm dependencies"
commands_added_or_upgraded:
  - "kobean init [dir] [--upgrade] [--persona <p>] [--json]"
  - "kobean status [dir] [--json]"
  - "kobean role verify <role> [dir] [--base <ref>] [--json]"
  - "kobean ui check [dir] [--url <url>] [--strict] [--json]"
  - "kobean memory <list|add|remove|compact> [options] [--json]"
  - "kobean mcp add <figma-context|agentation|shadcn|21st-dev>"
```

---

## Human Summary (Layer 1 — New CLI Capabilities)

All new capabilities live inside the existing zero-dependency `bin/kobean.js` binary:
- **`kobean init`** now auto-detects your stack in `< 2s`, writes `.kobean/project.yaml`, never wipes local learnings/MCPs on `--upgrade`, and shows your next step.
- **`kobean status`** prints a clean 10-line project dashboard (stack, persona, active Beads tasks, memory rules, gate health, and recommended next prompt).
- **`kobean role verify <role>`** proves mathematically via `git diff` that a subagent stayed inside its allowed folders.
- **`kobean ui check`** catches broken accessibility (`alt`, `:focus-visible`) and AI-slop defects before any UI task is marked done.
- **`kobean memory`** manages up to 30 scoped project learnings safely.

---

## 1. `kobean init` (Upgraded Auto-Sense & Upgrade-Safe Contract)

### Signature
```bash
kobean init [target-dir] [--upgrade] [--persona auto|executive|designer|engineer] [--json]
```

### Behavioral Contract
1. **Engine Refresh (Idempotent):** Copies `doctrine.md`, `GUIDE.md`, `roles/`, `references/`, `templates/`, `skills/`, `rules/`, `SOURCES.md` into `<target>/.kobean/`.
2. **Protected User Files (NEVER Overwritten):**
   - `.kobean/project.yaml`
   - `.kobean/memory.yaml`
   - `.kobean/mcp.json`
   - `.kobean/constitution.md`
   - `<target>/DESIGN.md`
   - `<target>/PRODUCT.md`
3. **Auto-Sense Stack Detector (`detectProjectProfile(targetDir)`):**
   - Inspects `package.json` (dependencies: `next`, `react`, `vue`, `svelte`, `tailwindcss`, `@radix-ui/*`, `@base-ui-components/*`, `hono`, `express`, `vitest`, `jest`, `@playwright/test`), lockfiles (`bun.lock*`, `pnpm-lock.yaml`, `yarn.lock`, `package-lock.json`), `go.mod`, `Cargo.toml`, `pyproject.toml`, `Package.swift`, and `apps/*` / `packages/*` workspaces.
   - Generates `.kobean/project.yaml` if absent; generates `.kobean/memory.yaml` (with `entries: []`) if absent.
4. **Guided Output Footer:** Prints detected stack + a 3-line **Next-Action Compass** showing exact example prompts for the repo.

---

## 2. `kobean status` (Organization Compass)

### Signature
```bash
kobean status [target-dir] [--json]
```

### JSON Output Schema (`--json`)
```json
{
  "project": "kobean-skills",
  "archetype": "cli-library",
  "persona": "auto",
  "designSpecPresent": true,
  "productSpecPresent": false,
  "memory": { "count": 4, "max": 30 },
  "beads": { "readyCount": 2, "nextId": "bd-102" },
  "atlas": { "status": "ok", "staleCount": 0 },
  "nextRecommendedAction": "Run `kb-build` on ready Bead bd-102 or `kobean ui check` before PR."
}
```

---

## 3. `kobean role verify` (Deterministic Subagent Boundary Guard)

### Signature
```bash
kobean role verify <role-name> [target-dir] [--base <git-ref>] [--json]
```

### Algorithm & Exit Codes
1. Load `.kobean/roles/<role-name>.yaml` (fallback: `PKG_ROOT/roles/<role-name>.yaml`).
2. Merge `role_overrides.<role-name>.writes_add` and `forbidden_add` from `.kobean/project.yaml` if present.
3. Collect dirty/touched files via:
   - If `--base <ref>`: `git diff --name-only <ref>...HEAD` + working tree changes.
   - Default: union of `git diff --name-only`, `git diff --cached --name-only`, and `git ls-files --others --exclude-standard` (excluding `.beads/**` metadata updates when `bd` is in `tools:`).
4. Convert each glob (`**`, `*`, `?`) via deterministic `globToRegExp(glob)` helper in `bin/kobean.js`:
   - **Violation Rule 1:** Any touched file matching any `forbidden` glob -> **FAIL**.
   - **Violation Rule 2:** If `subagent_type == "research"` (`writes: []`) and `touched.length > 0` -> **FAIL**.
   - **Violation Rule 3:** Any touched file matching **zero** `writes` globs -> **FAIL**.
5. **Exit Codes:**
   - `0`: All touched files permitted.
   - `1`: One or more boundary violations (prints offending files + suggested owner role + `escalates_to`).
   - `2`: Unknown role or invalid repository path.

---

## 4. `kobean ui check` (Deterministic UI/UX & Accessibility Gate)

### Signature
```bash
kobean ui check [target-dir] [--url <http-url>] [--strict] [--json]
```

### Static Ruleset (Zero-Dependency, Runs in `< 500ms` on `.tsx`, `.jsx`, `.html`, `.vue`, `.svelte`, `.css`)

| Rule ID | Severity | Detection Rule | Exemption / Allowlist |
| :--- | :--- | :--- | :--- |
| `UI-A11Y-001` | **ERROR** | `<img` tag missing `alt=` attribute (JSX `alt={...}` or HTML `alt="..."`) | `<img aria-hidden="true"` with `role="presentation"` |
| `UI-A11Y-002` | **ERROR** | `outline: none`, `outline: 0`, or Tailwind `outline-none` without `:focus-visible` / `focus-visible:ring` / `focus-visible:outline` in same rule/class string | `/* kobean-ignore UI-A11Y-002: custom focus indicator */` |
| `UI-SLOP-001` | **ERROR** | Banned placeholder/slop copy in UI markup: `"Lorem ipsum"`, `"Supercharge your workflow"`, `"Unleash the power of AI"`, `"Next-generation platform"` | Test fixture files (`*.test.*`, `*.spec.*`, `docs/**`, `specs/**`) |
| `UI-ASSET-001` | **ERROR** | Relative static asset `<img src="/..."` or `src="./..."` referencing a missing file in `public/` or relative directory | Dynamic template expressions |
| `UI-SLOP-002` | **WARN** *(ERROR in `--strict`)* | Default AI neon purple-indigo gradient (`#6366f1` paired with `#a855f7` / `#8b5cf6`, or `from-indigo-500` + `to-purple-500`) | Explicitly listed in `DESIGN.md` semantic tokens |
| `UI-SURF-001` | **WARN** | Full-bleed raw `#000000` or `#ffffff` background declarations when `DESIGN.md` specifies tinted canvas tokens | Elevated card surface or `DESIGN.md` allowlist |
| `UI-MOTION-001` | **WARN** | CSS `@keyframes` or transition animating layout properties (`width`, `height`, `top`, `left`, `margin`) instead of `transform`/`opacity` | Explicit `/* kobean-ignore */` |

### Optional Live Mode (`--url <http-url>`)
- If `--url` is passed and `@axe-core/cli` or Playwright is installed, runs WCAG 2.2 AA check and promotes any `critical` or `serious` violation to **ERROR**. If neither tool is installed, logs `[info] Live WCAG browser gate skipped (use chrome-devtools-mcp or install @axe-core/cli)`.

### Exit Codes
- `0`: `0` errors (warnings allowed unless `--strict`).
- `1`: `>= 1` error (or `>= 1` warning when `--strict`).

---

## 5. `kobean memory` (Bounded Project Self-Learning CLI)

### Signatures
```bash
kobean memory list [--scope global|ui|api|db|auth|test|build|ci] [--json]
kobean memory add --scope <scope> --trigger "<when>" --rule "<imperative>" [--source "<src>"]
kobean memory remove <MEM-ID>
kobean memory compact [--dry-run] [--json]
```

### Behavioral Contract
- `add`: Validates `scope` enum, enforces `rule.length <= 200` and single-line constraint. If `entries` has an identical `scope + normalized(trigger)`, increments `hits` and updates `rule` in place instead of duplicating! If `entries.length >= 30`, exits `1` instructing `kobean memory compact`.
- `compact`: Merges duplicate/overlapping triggers, removes superseded low-confidence entries if needed, and lists any entry with `hits >= 5` as a **Promotion Candidate** for `.kobean/constitution.md`.

---

## 6. New `Design & UI` Category in `MCP_PRESETS` (`bin/kobean.js`)

Adds 4 vetted presets under category `'Design & UI'`:

| Preset Key | Package / Command | Required Env | Purpose |
| :--- | :--- | :--- | :--- |
| `figma-context` | `npx -y figma-developer-mcp --stdio` | `FIGMA_API_KEY` | Extracts clean Figma AutoLayout, spacing, and token nodes (`GLips/Figma-Context-MCP`). |
| `agentation` | `npx -y agentation-mcp` | *(none)* | Live localhost visual annotation pin-to-fix bridge (`benjitaylor/agentation`). |
| `shadcn` | `npx -y shadcn@latest mcp` | *(none)* | Official `shadcn/ui` registry inspection & primitive installation without hallucination. |
| `21st-dev` | `npx -y @21st-dev/magic@latest` | `TWENTY_FIRST_API_KEY` | Vetted React/Tailwind minimalist UI component discovery (`21st-dev/magic-mcp`). |
