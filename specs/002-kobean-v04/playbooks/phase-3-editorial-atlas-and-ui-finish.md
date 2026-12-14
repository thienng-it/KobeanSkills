# Playbook — Wave 3: Editorial SVG Atlas 2.0, Architecture Diagnosis & Computed UI DOM Finish Gate

```yaml
wave: 3
spec_ref: "specs/002-kobean-v04/spec.md"
scenarios_covered: ["SC-05", "SC-06"]
roles: ["atlas-architect", "ui-ux-designer", "backend"]
```

## 1. Red Phase (Write Failing Tests First)

Create `tests/atlas-editorial.test.js`:
1. **`ATLAS-SVG-001` (Missing `viewBox`):** HTML/SVG file in `docs/atlas/` without `viewBox` fails `kobean atlas check --json`.
2. **`ATLAS-SVG-002` (Coordinate Clipping):** `<rect x="760" width="120">` inside `viewBox="0 0 800 400"` fails with clipping error.
3. **`ATLAS-SVG-003` (Drop Shadow in Editorial Mode):** `<feDropShadow>` inside an `--editorial` check (or `style: "editorial-svg"` manifest) triggers `ATLAS-SVG-003`.
4. **`ATLAS-SVG-004` (Text Label Collision):** Two `<text x="100" y="80">AuthService</text>` and `<text x="112" y="82">BillingAPI</text>` fail overlap check; properly spaced 4px-grid editorial SVG passes (`exit 0`).
5. **`diagnose` Manifest Citations:** `atlas.json` containing `diagnostics[].sources` validates line bounds via `kobean atlas check`.

## 2. Green Phase (Implementation)

1. **`bin/kobean.js` (`backend`):**
   - Extend `collectSourcesFromManifest` to validate `diagnostics[].sources`.
   - Implement `lintSvgGeometry(content, docRel, isEditorial)` inside `runAtlasCheck` (`ATLAS-SVG-001..004`) + `--editorial` flag.
2. **`references/design/diagrams-and-workflows.md` & `references/checklists/atlas-quality.md` & `skills/kb-atlas/SKILL.md` (`atlas-architect`):**
   - Add **`diagnose` mode** (circular dependencies, god-modules `> 800` LOC, layer violations overlaid with citations).
   - Add **Conclusion-First 1-Page Explainer** panel pattern.
   - Add **Editorial SVG Craft** (`4px` grid, `1px` hairlines, `0` shadows, `4/10` target density, `1` focal accent color) + Event Modeling, Service Blueprint, Wardley Map, and 2×2 Quadrant archetypes.
3. **`references/checklists/ui-gates.md` & `skills/kb-ui/SKILL.md` (`ui-ux-designer`):**
   - Add domain-to-`DESIGN.md` token synthesis step for greenfield apps.
   - Add deterministic **`chrome-devtools-mcp` Computed DOM Finish Gate** (`evaluate_script` verifying `0` horizontal overflow, `<= 2px` left/right container symmetry, and `0` broken images/SVGs at `1440px` & `390px`).

## 3. Exit Gate
- `node --test tests/atlas-editorial.test.js` -> `PASS`
- `node bin/kobean.js budget` -> `PASS` (`<= 1,800` passive tokens)
