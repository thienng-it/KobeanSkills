# Optical Geometry & Restrained Motion Laws (Framework-Agnostic)

> Distilled from `jakubkrehel/skills`, `emilkowalski/skills`, and `transitions.dev`.
> Load progressively during component styling, layout polish, or micro-interaction work.

---

## 1. Optical Geometry & Spatial Precision

1. **Concentric Border Radii:** Always derive nested radii mathematically: `R_outer = R_inner + padding` (or `R_inner = max(2px, R_outer - padding)`). Never reuse identical radii on nested containers.
2. **4px / 8px Spatial Grid:** Snap padding, gaps, heights, and icon frames to `4px` increments (`4, 8, 12, 16, 24, 32, 48, 64`). Use `2px` only for optical nudges or micro-badges.
3. **Optical Icon Alignment:** Asymmetric glyphs (play triangles, chevrons, arrows) look off-center when geometrically centered—nudge `1px` toward their visual weight (e.g., `translateX(1px)` on a right-pointing play icon).
4. **Hairline Borders Over Heavy Shadows:** Separate surfaces with `1px solid` hairline borders at `8%–12%` alpha (`rgba(..., 0.08–0.12)`) before reaching for drop shadows. Reserve soft multi-layered shadows strictly for floating overlays (popovers, dialogs, menus).
5. **Tabular Numerals:** Apply `font-variant-numeric: tabular-nums` to every metric, price, timer, countdown, table column, and live counter so digits never jitter horizontally.
6. **Optical Text Wrapping:** Use `text-wrap: balance` on headings (`h1`–`h3`, hero subheads) to prevent orphan words, and `text-wrap: pretty` on body paragraphs.
7. **Tight Display Tracking:** Tighten letter-spacing slightly (`-0.02em` to `-0.035em`) on large display headings (`>= 28px`); keep body copy at `0em` and uppercase micro-labels (`11px–12px`) slightly tracked (`+0.04em` to `+0.08em`).
8. **Readable Line Measure:** Cap prose containers at `60ch–72ch` with `1.5–1.6` line-height; tighten headings to `1.1–1.25`.
9. **Baseline & Button Centering:** Pair `16px–20px` icons with `14px–15px` labels at `1.5px` stroke width; keep icon-to-label gaps tight (`6px–8px`) and button vertical padding optically balanced.
10. **Hit Targets Over Visual Bounds:** Keep interactive hit areas `>= 36px` desktop / `>= 44px` touch (`min-h-[44px] min-w-[44px]`), even when the visible icon is `16px–20px`.
11. **Zero Layout Shift Skeletons:** Match skeleton dimensions, border radii, and line heights 1:1 to populated content (`CLS = 0`).
12. **Tinted Surface Depth:** Build elevation through subtle lightness steps (canvas -> card -> elevated popover) in tinted neutrals rather than pure `#000000` / `#ffffff`.
13. **Aligned Content Edges:** Keep outer section containers, headers, and footers locked to the exact same left/right grid rails across breakpoints (`1440px`, `1024px`, `768px`, `390px`).
14. **Subpixel & Hairline Crispness:** Avoid fractional transforms on resting text; prefer `border` or `box-shadow: inset 0 0 0 1px ...` for crisp edges across 1x/2x DPR displays.

---

## 2. Restrained, Interruptible Motion

15. **GPU-Composited Properties Only:** Animate **only** `transform` and `opacity` (and `clip-path` when justified). Never animate layout-triggering properties (`width`, `height`, `top`, `left`, `margin`, `padding`).
16. **Snappy Ease-Out Curves:** Use fast-start, smooth-settle ease-out curves for entries and state changes: `cubic-bezier(0.16, 1, 0.3, 1)` (strong ease-out) or `cubic-bezier(0.22, 1, 0.36, 1)`. Never use `linear` for UI movement or `ease-in` for entries.
17. **Duration Discipline:**
    - Hover, color, border, press feedback: `100ms–140ms`.
    - Popovers, dropdowns, dialogs, drawers, tabs: `150ms–220ms`.
    - Page/hero entrances (`data-enter`): `260ms–380ms` max. Never exceed `400ms` for interactive UI.
18. **Tactile Press Feedback:** Apply `transform: scale(0.98)` (or `0.97` on compact icon buttons) on `:active` for instant physical response without layout shift.
19. **Zero Spring Bounce on Utility UI:** Never use bouncy overshoot springs on high-frequency utility controls (dropdowns, context menus, tooltips, selects, command palettes, toggles). Reserve subtle springs only for deliberate physical gestures (drag-to-dismiss sheets, reorderable cards).
20. **Origin-Aware Scaling:** Scale popovers and menus from their trigger edge (`transform-origin: var(--trigger-origin)` starting from `scale(0.96)` + `opacity: 0`), never from `scale(0)`.
21. **Asymmetric Exit Timing:** Exits should be ~20–30% faster than entrances (`120ms–150ms`) so dismissed UI gets out of the user's way immediately.
22. **Always Interruptible:** Never lock input while an animation plays; use CSS transitions or interruptible spring/WAAPI states so rapid hover/click reversals respond immediately.
23. **Short Travel Distance:** Keep entrance/exit translations subtle (`4px–12px` for UI controls, `16px–24px` max for hero reveals)—never fly elements across the viewport.
24. **Subtle Hover Lift:** Linked cards lift `1px–2px` (`translateY(-2px)`) and framed media scales `1.02` inside `overflow: hidden`. Ban 3D tilt gimmicks and auto-advancing carousels.
25. **Stagger Restraint:** When revealing lists or hero groups, cap stagger at `30ms–50ms` per item and total stagger delay `<= 200ms`. Never stagger table rows or search results.
26. **Hover Capability Guard:** Wrap hover-only transitions in `@media (hover: hover) and (pointer: fine)` so touch devices never get stuck in hover states.
27. **No `transition: all`:** Explicitly list properties (`transition: transform 150ms ease-out, opacity 150ms ease-out`) to prevent accidental layout or theme-switch flashes.
28. **Promote Sparingly:** Avoid permanent `will-change: transform` on dozens of static elements; apply only during active gestures or transitions.
29. **Focus Ring Clarity:** Keep `:focus-visible` outlines crisp and immediate (zero slow fade-in delay) with `outline-offset: 2px`.
30. **Mandatory Reduced Motion Fallback:** Always honor user accessibility preferences:
    ```css
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
      }
    }
    ```
