# Design System: KobeanSkills Documentation Portal

## 1. Aesthetic Direction & Mood
- **Archetype:** Minimalist Precision / Editorial Developer Tooling
- **Mode Default:** `light-first` with automatic `prefers-color-scheme` and crisp `dark` parity
- **Information Architecture:** Zoom-in progression (**Big Picture** → **Core Systems** → **Playbooks** → **Small Pieces Explorer** → **Anatomy & Doctrine**)
- **Density:** Calm & breathable (`4px` sub-grid, `8px` primary spatial rhythm, `1080px` max content rail)

## 2. Typography Scale
- **Heading & UI Font:** `Inter`, `-apple-system`, `BlinkMacSystemFont`, `system-ui`, `sans-serif`
- **Monospace Font:** `JetBrains Mono`, `ui-monospace`, `SFMono-Regular`, `Menlo`, `monospace` (`font-variant-numeric: tabular-nums` mandatory on metrics and counts)
- **Scale:**
  - Hero `clamp(32px, 4.5vw, 48px)` / `1.12` (`-0.032em`, `text-wrap: balance`)
  - Section H2 `26px` / `1.22` (`-0.025em`)
  - Card H3 `16px` / `1.35` (`-0.01em`)
  - Body `15px` / `1.6` (`68ch` max measure, `text-wrap: pretty`)
  - Meta / Kicker `12px` / `1.4` (`+0.06em` uppercase)

## 3. Semantic Color Tokens (Allowlisted in `kobean ui check`)
- **Surface Canvas:** `#FAF9F6` (light) / `#0B0D10` (dark)
- **Surface Elevated:** `#FFFFFF` (light) / `#11141A` (dark)
- **Surface Subtle:** `#F3F1EC` (light) / `#161B23` (dark)
- **Border Hairline:** `rgba(17, 19, 21, 0.09)` (light) / `rgba(255, 255, 255, 0.09)` (dark)
- **Ink Primary / Secondary / Muted:** `#111315` / `#4B525C` / `#6B7280` (light) | `#F3F4F6` / `#A1A8B3` / `#717885` (dark)
- **Accent Primary (Kobean Amber):** `#B45309` (light AA contrast) / `#F59E0B` (dark AA contrast)
- **Status Semantic:** Success `#059669` / `#10B981` | Info `#0284C7` / `#38BDF8` | Danger `#DC2626` / `#F43F5E`

## 4. Optical Geometry & Elevation
- **Concentric Radii Law:** `R_outer = R_inner + padding` (Card `14px` = inner `8px` control + `6px` inset; Pill `9999px`)
- **Elevation:** `1px` hairline borders on resting surfaces; soft shadow reserved strictly for sticky header and floating focus states.
- **Equal Content Edges:** Every section aligns to the exact same `1080px` outer rail across `1440px`, `1024px`, `768px`, and `390px`.

## 5. Motion & Interaction Rules
- **GPU-Composited Only:** Animate strictly `transform` and `opacity` (`150ms–220ms cubic-bezier(0.16, 1, 0.3, 1)`).
- **Tactile Press:** `scale(0.98)` on `:active` buttons; `translateY(-2px)` card hover wrapped in `@media (hover: hover)`.
- **Accessibility:** Crisp `:focus-visible` (`2px` outline, `2px` offset), `>= 44px` touch targets on mobile, and full `@media (prefers-reduced-motion: reduce)` fallback.
