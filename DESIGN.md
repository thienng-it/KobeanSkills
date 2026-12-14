# Design System: KobeanSkills Documentation Portal

## 1. Aesthetic Direction & Mood
- **Archetype:** Apple-Inspired Minimalist Precision / Editorial Product Showcase
- **Mode Default:** `light-first` with automatic `prefers-color-scheme` and crisp `dark` parity (`saturate(180%) blur(20px)` frosted glass surfaces)
- **Information Architecture:** Zoom-in progression (**Big Picture Live Flow** → **4-Picture Bento Showcase** → **UI Craft Diff** → **Dual-Layer Personas** → **Small Pieces Explorer** → **Upgrade-Safe Anatomy**)
- **Density:** Airy & luminous (`4px` sub-grid, `8px` spatial rhythm, `1120px` max content rail, `88px` vertical section breathing room)

## 2. Typography Scale
- **Heading & UI Font:** `-apple-system`, `BlinkMacSystemFont`, `"SF Pro Display"`, `"Inter"`, `system-ui`, `sans-serif`
- **Monospace Font:** `"SF Mono"`, `"JetBrains Mono"`, `ui-monospace`, `SFMono-Regular`, `Menlo`, `monospace` (`font-variant-numeric: tabular-nums` mandatory on metrics and counts)
- **Scale:**
  - Hero `clamp(38px, 5.6vw, 64px)` / `1.06` (`-0.038em`, `text-wrap: balance`)
  - Section H2 `clamp(26px, 3.2vw, 38px)` / `1.14` (`-0.03em`)
  - Card H3 `17px` / `1.3` (`-0.015em`)
  - Body `16px` / `1.6` (`60ch` max measure, `text-wrap: pretty`)
  - Meta / Kicker `12px` / `1.4` (`+0.06em` uppercase)

## 3. Semantic Color Tokens (Allowlisted in `kobean ui check`)
- **Surface Canvas:** `#FBFBFD` (light) / `#000000` (dark)
- **Surface Elevated:** `#FFFFFF` (light) / `#141519` (dark)
- **Surface Subtle:** `#F5F5F7` (light) / `#1C1D22` (dark)
- **Border Hairline:** `rgba(17, 19, 21, 0.08)` (light) / `rgba(255, 255, 255, 0.10)` (dark)
- **Ink Primary / Secondary / Muted:** `#1D1D1F` / `#515154` / `#6E6E73` (light) | `#F5F5F7` / `#A1A1A6` / `#86868B` (dark)
- **Accent Primary (Kobean Amber):** `#B45309` (light AA contrast) / `#F59E0B` (dark AA contrast)
- **Status Semantic:** Success `#059669` / `#30D158` | Info `#0071E3` / `#0A84FF` | Danger `#DC2626` / `#FF453A`

## 4. Optical Geometry & Elevation
- **Concentric Radii Law:** `R_outer = R_inner + padding` (Bento Card `22px` = inner `14px` visual + `8px` inset; Pill `9999px`)
- **Elevation:** `1px` specular hairline borders (`inset 0 1px 0 rgba(255,255,255,0.10)` on dark cards) with soft ambient shadow on floating stages and sticky frosted header.
- **Equal Content Edges:** Every section aligns to the exact same `1120px` outer rail across `1440px`, `1024px`, `768px`, and `390px`.

## 5. Motion & Interaction Rules
- **GPU-Composited Only:** Animate strictly `transform`, `opacity`, and `stroke-dashoffset` (`200ms–500ms cubic-bezier(0.22, 1, 0.36, 1)` Apple smooth deceleration).
- **Lively Workflows:** Auto-cycling interactive pipeline with travelling signal pulses, scroll-triggered section reveals (`IntersectionObserver`), tactile `scale(0.97)` press, and gentle `translateY(-3px)` hover lift under `@media (hover: hover)`.
- **Accessibility:** Crisp `:focus-visible` (`2px` outline, `2px` offset), `>= 44px` touch targets on mobile, and full `@media (prefers-reduced-motion: reduce)` fallback.
