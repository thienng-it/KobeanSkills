# Phase 2 Playbook: Minimalist UI/UX System, `DESIGN.md`, Design MCPs & `kobean ui check`

```yaml
phase: 2
depends_on: [1]
roles_active: ["ui-ux-designer", "frontend", "backend"]
estimated_tasks: 5
target_files:
  create:
    - "templates/DESIGN.md"
    - "references/design/optical-motion.md"
    - "references/checklists/ui-gates.md"
    - "tests/ui-check.test.js"
  modify:
    - "references/design/impeccable-taste.md"
    - "skills/kb-ui/SKILL.md"
    - "bin/kobean.js"
```

---

## Goal (Plain Summary)
Upgrade `kb-ui` into a complete, closed-loop minimalist design engineering workbench: adopt `DESIGN.md` alongside `PRODUCT.md`, distill precision optical & motion math (`emilkowalski` + `jakubkrehel`), wire 4 vetted `Design & UI` MCP connectors into the marketplace, and enforce objective quality via `kobean ui check`.

---

## Step-by-Step Execution Checklist

### Step 2.1 — Author `templates/DESIGN.md`, `optical-motion.md` & `ui-gates.md`
1. **`templates/DESIGN.md`:** Create clean minimalist template matching `data-model.md` §3 (`google-labs-code/design.md` & `VoltAgent/awesome-design-md` compatible).
2. **`references/design/optical-motion.md`:** Distill ~30 universal, framework-agnostic craft laws (`<= 90` lines total to preserve context economy):
   - **Optical Geometry (`jakubkrehel`):** Concentric border radii (`R_outer = R_inner + padding`), `4px/8px` spatial grid, optical play/chevron icon nudging (`1px` toward visual weight), hairline `1px` borders (`8–12%` alpha) over heavy shadows, `tabular-nums` on dynamic counters/tables, `text-wrap: balance` on headings and `pretty` on body copy.
   - **Restrained Motion (`emilkowalski` / `transitions.dev`):** Animate **only** `transform` and `opacity`; `150ms–220ms` `cubic-bezier(0.16, 1, 0.3, 1)` for entries/exits; `100ms–140ms` for hover/press (`scale(0.98)` active feedback on buttons); **zero spring bounce** on high-frequency utility UI (dropdowns, menus, tooltips, command palettes); mandatory `@media (prefers-reduced-motion: reduce)` fallback.
3. **`references/checklists/ui-gates.md`:** Document rule IDs `UI-A11Y-001` through `UI-MOTION-001` and remediation patterns.

### Step 2.2 — Upgrade `impeccable-taste.md` & `skills/kb-ui/SKILL.md`
1. Update Contract Precedence in `kb-ui/SKILL.md` & `impeccable-taste.md`:
   - Read **`DESIGN.md`** first for visual tokens, typography, geometry, and motion.
   - Read **`PRODUCT.md`** (if present) for business domain, audience, and copy voice.
   - If neither exists, scaffold `DESIGN.md` from `templates/DESIGN.md` (and `PRODUCT.md` only when product copy/positioning is needed).
2. Add progressive-disclosure step loading `references/design/optical-motion.md` during component styling, layout polish, or animations.
3. Document optional visual workflow accelerators: `kobean mcp add figma-context | agentation | shadcn | 21st-dev` and `react-grab` for instant DOM-to-file selection.
4. Require `kobean ui check` (exit `0`) alongside `chrome-devtools-mcp` multi-viewport verification before completing any UI task.

### Step 2.3 — Write Failing UI Gate & MCP Tests First (Red Phase)
Create `tests/ui-check.test.js` (and Design MCP assertions in `tests/memory-and-mcp.test.js`):
- Fixture `.tsx` with `<img src="/logo.png" />` (missing `alt` and missing `public/logo.png`) -> `UI-A11Y-001` + `UI-ASSET-001` errors (exit `1`).
- Fixture `.tsx` with `className="outline-none"` and no `focus-visible:` -> `UI-A11Y-002` error (exit `1`); adding `focus-visible:ring-2` -> passes (exit `0`).
- Fixture `.tsx` containing `"Supercharge your workflow"` -> `UI-SLOP-001` error (exit `1`).
- Fixture `.css` using `#6366f1` + `#a855f7` gradient -> `UI-SLOP-002` warning (exit `0` default, exit `1` with `--strict`); adding `#6366f1` to `DESIGN.md` allowlists it (`0` warnings).
- Verify `MCP_PRESETS` contains `figma-context`, `agentation`, `shadcn`, and `21st-dev` under `'Design & UI'`.

### Step 2.4 — Implement Design MCP Presets & `kobean ui check` in `bin/kobean.js` (Green Phase)
1. Add `'Design & UI'` presets (`figma-context`, `agentation`, `shadcn`, `21st-dev`) to `MCP_PRESETS` in `bin/kobean.js`.
2. Implement `runUiCheck(targetDir, flags)` scanning `.tsx`, `.jsx`, `.html`, `.vue`, `.svelte`, `.css` (ignoring `node_modules`, `.git`, `dist`, `build`, `.next`, `vendor`, `docs`, `specs`, `tests`), parsing hex tokens from `DESIGN.md` as an automatic allowlist, supporting `kobean-ignore`, `--strict`, `--json`, and optional `--url <url>` live check.

### Phase 2 Exit Gate
```bash
node --test tests/ui-check.test.js
./scripts/lint.sh
```
