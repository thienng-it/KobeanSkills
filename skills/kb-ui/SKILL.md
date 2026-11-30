---
name: kb-ui
description: >-
  Minimalist UI/UX design, art direction, and frontend craft using DESIGN.md,
  Impeccable (default), Taste-Skill (bold), optical-motion laws, kobean ui check,
  and chrome-devtools-mcp verification. Use when designing, building, restyling,
  polishing, or auditing web or mobile interfaces.
---

# `kb-ui` — Minimalist UI/UX Craft, `DESIGN.md` & Closed-Loop Verification

Distilled from **Impeccable** (`pbakaus/impeccable`), **Taste-Skill** (`Leonxlnx/taste-skill`), **Optical Geometry & Restrained Motion** (`jakubkrehel`, `emilkowalski`, `transitions.dev`), **UI-UX-Pro-Max**, **Vercel Web Design Guidelines**, and **Addy Osmani Web Quality Skills**.

## Active Roles Loaded by This Skill
- [`~/.kobean/roles/ui-ux-designer.yaml`](../../roles/ui-ux-designer.yaml) *(art direction, `DESIGN.md`, tokens, geometry)*
- [`~/.kobean/roles/frontend.yaml`](../../roles/frontend.yaml) *(React/Next.js/Tailwind implementation)*
- [`~/.kobean/roles/a11y-auditor.yaml`](../../roles/a11y-auditor.yaml) *(WCAG 2.2 AA & `kobean ui check` verification)*

---

## Procedure

### 1. Activate Web Guidance & Load Design Contracts
1. **Mandatory on Antigravity:** On HTML/CSS/DOM work, read and apply the installed `modern-web-guidance` skill first so modern native primitives (`<dialog>`, popover, container queries, `:focus-visible`) are used over legacy hacks.
2. Read `references/design/impeccable-taste.md` and `references/checklists/wcag.md` (from `.kobean/` or `~/.kobean/`).
3. **Progressive Disclosure — Optical & Motion Laws:** Whenever styling components, refining spacing/radii, or authoring transitions, load `references/design/optical-motion.md` (`R_outer = R_inner + padding`, `4px/8px` grid, `150ms–220ms` GPU-only `transform/opacity`, `scale(0.98)` press, zero utility spring bounce, `prefers-reduced-motion`).
4. Load scoped UI learnings if `.kobean/memory.yaml` exists: `kobean memory list --scope ui`.

### 2. Establish `DESIGN.md` First (`PRODUCT.md` Optional) & Mode
1. **Contract Precedence:**
   - Read **`DESIGN.md`** in the project root first for visual tokens, typography, geometry, and motion.
   - Read **`PRODUCT.md`** (if present) for business domain, audience, and copy voice.
   - If neither exists, scaffold `DESIGN.md` from `templates/DESIGN.md` (from `.kobean/` or `~/.kobean/`), and scaffold `PRODUCT.md` only when product copy or positioning is needed.
2. Select the design mode:
   - **`default` (Impeccable Craft):** For product UIs, dashboards, forms, tables, settings, and workflows. Focus on clarity, hierarchy, `tabular-nums`, tinted neutrals, hairline borders, and complete states.
   - **`bold` (Taste-Skill 2.5 Art Direction):** Triggered when the user asks for `bold`, a landing page, marketing site, or portfolio. Enforce 1-section-per-screen rhythm at `1440x900`, equal left/right edges, `data-enter` hero entrance + 1–2 dealt visual moments, plain copy, and zero captions underneath visuals.

### 3. Optional Visual Workflow Accelerators (Opt-In MCPs & DOM Selection)
When working from Figma specs, component registries, or live visual feedback, opt in to vetted Design & UI MCPs:
```bash
kobean mcp add figma-context   # Extract Figma AutoLayout, spacing & tokens
kobean mcp add agentation      # Live localhost visual pin-to-fix bridge
kobean mcp add shadcn          # Official shadcn/ui registry inspection
kobean mcp add 21st-dev        # Vetted React/Tailwind minimalist primitives
```
- **Tip (`react-grab`):** For rapid visual iteration on React apps, use `react-grab` in local dev to select any rendered DOM node and jump directly to its owning component file and line.

### 4. Build with Hard Anti-Slop Bans & Optical Precision
While implementing (`frontend` role):
- **Never** ship neon purple-to-blue AI gradients (unless explicitly declared in `DESIGN.md`), 3-equal-icon marketing cards, or filler AI copy (`"Supercharge your workflow"`, `"Lorem ipsum"`).
- Implement all **4 required states** for every async/data view: `loading` (layout-matched skeleton with `CLS = 0`), `empty`, `error` (with retry), and `populated`.
- Ensure every interactive element has distinct `:hover`, `:active` (`scale(0.98)`), `:focus-visible`, and `:disabled` states plus full keyboard operability.

### 5. Mandatory Closed-Loop Verification (`kobean ui check` + `chrome-devtools-mcp`)
Never declare a UI task finished from static code alone:
1. **Deterministic Static & Token Gate (Required Exit `0`):**
   ```bash
   kobean ui check            # Add --strict for release/PR polish, or --url http://localhost:3000 for live axe-core
   ```
   Resolve every `UI-A11Y-*`, `UI-SLOP-*`, `UI-ASSET-*`, `UI-SURF-*`, and `UI-MOTION-*` finding per `references/checklists/ui-gates.md`.
2. **Live Browser Verification (`chrome-devtools-mcp`):**
   - Inspect layout, equal edges, and visual polish at `1440px`, `1024px`, `768px`, and `390px` (`resize_page` + `take_screenshot`).
   - Verify the accessibility tree (`take_snapshot`) and zero console errors (`list_console_messages`).
   - On Antigravity, delegate deep accessibility or LCP regressions to `a11y-debugging` and `debug-optimize-lcp`.

## Required Output Footer
End with a 1–2 line Ponytail note (skipped/cut + residual risk) and the **Next-Action Compass**:
> **Next Compass:** Run `kb-review` before opening a PR · *Alt:* Run `kobean ui check --strict --url <dev-url>` for live WCAG verification.
