# Deterministic UI/UX & Accessibility Gate (`kobean ui check`)

> Objective static + optional live gate enforced by `kb-ui`, `kb-review`, and `kb-ship`.
> CLI contract: `kobean ui check [target-dir] [--url <http-url>] [--strict] [--json]`

---

## 1. Static Ruleset (`< 500ms`, Zero Dependencies)

Scans `.tsx`, `.jsx`, `.html`, `.vue`, `.svelte`, and `.css` files (automatically ignoring `node_modules`, `.git`, `dist`, `build`, `.next`, `docs`, `specs`, `tests`, and test fixtures `*.test.*`, `*.spec.*`).

| Rule ID | Severity | What It Catches | Remediation Pattern |
| :--- | :--- | :--- | :--- |
| **`UI-A11Y-001`** | **ERROR** | `<img` tag missing `alt=` attribute (JSX `alt={...}` or HTML `alt="..."`). | Add descriptive `alt="..."` for informative images, or `alt="" aria-hidden="true" role="presentation"` for decorative images. |
| **`UI-A11Y-002`** | **ERROR** | `outline: none`, `outline: 0`, or Tailwind `outline-none` without `:focus-visible`, `focus-visible:ring`, or `focus-visible:outline` in the same rule/class string. | Pair `outline-none` with `focus-visible:ring-2 focus-visible:ring-offset-2` (or keep native `:focus-visible` outline). |
| **`UI-SLOP-001`** | **ERROR** | Banned placeholder or generic AI-slop copy in UI markup: `"Lorem ipsum"`, `"Supercharge your workflow"`, `"Unleash the power of AI"`, `"Next-generation platform"`. | Replace with concrete, domain-specific copy grounded in `PRODUCT.md` or actual product capabilities. |
| **`UI-ASSET-001`** | **ERROR** | Relative static asset `<img src="/..."` or `src="./..."` referencing a file that does not exist in `public/` or the relative directory. | Add the missing asset, fix the path, or use a verified dynamic expression/URL. |
| **`UI-SLOP-002`** | **WARN** *(ERROR in `--strict`)* | Default AI neon purple-indigo gradient (`#6366f1` paired with `#a855f7` / `#8b5cf6`, or `from-indigo-500` + `to-purple-500`). | Use domain-calibrated tokens from `DESIGN.md`. If intentionally part of the brand, declare the hex tokens in `DESIGN.md`. |
| **`UI-SURF-001`** | **WARN** | Full-bleed raw `#000000` or `#ffffff` background declarations when `DESIGN.md` specifies tinted canvas tokens. | Reference the tinted semantic canvas/surface token from `DESIGN.md` (elevated card surfaces or `DESIGN.md` hex allowlist are exempt). |
| **`UI-MOTION-001`** | **WARN** | CSS `@keyframes` or `transition` animating layout properties (`width`, `height`, `top`, `left`, `margin`) instead of GPU-composited `transform`/`opacity`. | Refactor animation to use `transform` (`translate`, `scale`) and `opacity` per `references/design/optical-motion.md`. |

---

## 2. Domain-Driven `DESIGN.md` Synthesis, Allowlisting & `kobean-ignore`

### Greenfield Domain-Driven `DESIGN.md` Synthesis (`ui-ux-pro-max v2.0` Subordinate to Impeccable Bans)
When scaffolding a new `DESIGN.md` for a greenfield product (before authoring components):
1. Map **Product Domain + Audience** (`PRODUCT.md` or prompt intent) -> **Section Rhythm** (`default` dense utility vs. `bold` 1-section-per-viewport), **Typographic Pairing** (`display`, `sans`, `mono` with `tabular-nums`), **Tinted Neutral Surface Ramp** (canvas -> card -> elevated border), and **Single Focal Accent Token**.
2. **Precedence Rule:** Lookup palettes and archetype heuristics from `ui-ux-pro-max v2.0` are strictly subordinate to **Impeccable** hard bans—never import neon indigo-purple gradients (`UI-SLOP-002`), 3-equal-icon marketing filler rows, low-contrast text (< WCAG AA), or layout-thrashing animations (`UI-MOTION-001`).

### Automatic `DESIGN.md` Allowlist
- `kobean ui check` automatically parses hex color tokens (`#RRGGBB`) declared in the project root `DESIGN.md`.
- Any brand hex explicitly documented in `DESIGN.md` is allowlisted against `UI-SLOP-002` and `UI-SURF-001` so intentional brand palettes never trigger false positives.

### Inline Suppression (`kobean-ignore`)
Use inline comments **only** when a rule has a justified, accessible exception (always include a short reason):

```css
/* kobean-ignore UI-A11Y-002: custom high-contrast focus ring rendered on parent container */
.custom-input:focus { outline: none; }

/* kobean-ignore UI-MOTION-001: one-time accordion height fallback */
.accordion { transition: height 180ms ease-out; }
```

```tsx
{/* kobean-ignore UI-A11Y-002: focus ring applied via parent group-focus-visible */}
<input className="outline-none" />
```

---

## 3. Optional Live Browser Gate (`--url`) & Computed Browser DOM Finish Gate (`chrome-devtools-mcp`)

When a local dev server is running, pass `--url` to layer live WCAG 2.2 AA verification on top of the static gate:

```bash
kobean ui check --url http://localhost:3000
```

- If `@axe-core/cli` or Playwright is installed, runs an automated WCAG 2.2 AA audit against the live URL and promotes any **`critical`** or **`serious`** violation to **ERROR**.
- If neither is installed, logs `[info] Live WCAG browser gate skipped (use chrome-devtools-mcp or install @axe-core/cli)` and completes the static check cleanly.

### Mandatory `chrome-devtools-mcp` Computed Browser DOM Finish Gate (`taste-skill v2.5`)
Resize to **`1440x900` (`1440px`)** and **`390x844` (`390px`)** via `resize_page`, inspect visuals (`take_screenshot`, `take_snapshot`, `list_console_messages`), and run `evaluate_script` to verify three deterministic DOM invariants:
1. **Zero Horizontal Overflow:** `document.documentElement.scrollWidth <= window.innerWidth`.
2. **Equal Left/Right Container Symmetry (`<= 2px`):** Top-level centered containers satisfy `Math.abs(rect.left - (window.innerWidth - rect.right)) <= 2`.
3. **Zero Broken Visual Assets (`0` broken `<img>`/`<svg>`):** Every visible `<img>` satisfies `complete && naturalWidth > 0`, and every visible `<svg>` has `width > 0 && height > 0`.

```json
{
  "function": "() => { const vw = window.innerWidth; const overflow = document.documentElement.scrollWidth > vw; const containers = [...document.querySelectorAll('main > section > div, [data-container], .container')].filter((el) => el.offsetParent !== null); const asymmetric = containers.filter((el) => { const r = el.getBoundingClientRect(); return r.width < vw - 16 && Math.abs(r.left - (vw - r.right)) > 2; }).length; const brokenImgs = [...document.querySelectorAll('img')].filter((el) => el.offsetParent !== null && (!el.complete || el.naturalWidth === 0)).length; const brokenSvgs = [...document.querySelectorAll('svg')].filter((el) => { const r = el.getBoundingClientRect(); return el.checkVisibility?.() !== false && (r.width === 0 || r.height === 0); }).length; return { vw, ok: !overflow && asymmetric === 0 && brokenImgs === 0 && brokenSvgs === 0, overflow, asymmetric, brokenImgs, brokenSvgs }; }"
}
```

---

## 4. Exit Codes & CI Usage

| Flag / Mode | Exit `0` | Exit `1` |
| :--- | :--- | :--- |
| Default (`kobean ui check`) | `0` errors (warnings reported) | `>= 1` error |
| Strict (`kobean ui check --strict`) | `0` errors and `0` warnings | `>= 1` error or `>= 1` warning |
| Machine JSON (`kobean ui check --json`) | Emits structured `{ errors, warnings, summary }` | Same exit semantics as above |
