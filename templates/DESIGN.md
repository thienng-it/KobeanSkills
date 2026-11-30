# Design System: <Brand / Project Name>

> Compatible with Google Labs `design.md` and `VoltAgent/awesome-design-md`.
> Visual tokens live here; product voice, audience, and copy rules live in `PRODUCT.md`.

## 1. Aesthetic Direction & Mood
- **Archetype:** Minimalist Precision / Calm Functionalism
- **Mode Default:** `light-first` (with high-contrast `dark` parity)
- **Density:** Comfortable (`4px` sub-grid, `8px` primary spatial rhythm)

## 2. Typography Scale
- **Heading Font:** `Geist` (fallback: `Inter`, `system-ui`)
- **Body Font:** `Inter` (`15px`–`16px`, line-height `1.55`, max-measure `65ch`)
- **Monospace Font:** `JetBrains Mono` (`font-variant-numeric: tabular-nums` mandatory on metrics/tables)
- **Scale:** Hero `40px/1.1` (`-0.03em`) | H2 `28px/1.2` (`-0.02em`) | H3 `18px/1.35` | Body `15px/1.55` | Meta `12.5px/1.4`

## 3. Semantic Color Tokens (Allowlisted in `kobean ui check`)
- **Surface Canvas:** `#FAF9F6` (light) / `#0B0D10` (dark) — *never raw `#FFFFFF` / `#000000` full-bleed*
- **Surface Elevated:** `#FFFFFF` (light) / `#12151B` (dark)
- **Border Subtle:** `rgba(17, 19, 21, 0.09)` (light) / `rgba(255, 255, 255, 0.09)` (dark)
- **Ink Primary / Muted:** `#111315` / `#5A6069` (light) | `#F3F4F6` / `#9CA3AF` (dark)
- **Accent Primary:** `#0F5338` (single high-intent action color)
- **Status Semantic:** Success `#059669` | Warning `#D97706` | Danger `#DC2626`

## 4. Optical Geometry & Elevation
- **Concentric Radii Law:** `outer_radius = inner_radius + container_padding` (e.g., `12px` card = `8px` inner button + `4px` inset)
- **Base Radii:** Control `6px` | Card `12px` | Modal `16px` | Pill `9999px`
- **Elevation:** Prefer `1px` subtle borders over heavy drop shadows; max 2 shadow tiers.

## 5. Motion & Interaction Rules
- **Micro-Transitions:** `150ms–220ms` `cubic-bezier(0.16, 1, 0.3, 1)` on `transform` and `opacity` only.
- **No Utility Bounce:** Zero overshoot springs on dropdowns, menus, tooltips, or table rows.
- **Accessibility:** Full `prefers-reduced-motion: reduce` support and `:focus-visible` `2px` offset ring on all interactive controls.
