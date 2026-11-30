# Data Models & File Schemas — KobeanSkills v0.3

```yaml
# === AI MACHINE CONTRACT (LAYER 2 HEADER) ===
artifact: "specs/001-kobean-org-v2/data-model.md"
spec_ref: "specs/001-kobean-org-v2/spec.md"
storage_engine: "Git-tracked deterministic YAML & Markdown (zero binary/DB lock-in)"
schemas_defined:
  - ".kobean/project.yaml"
  - ".kobean/memory.yaml"
  - "DESIGN.md"
  - "roles/<role>.yaml (v2 schema)"
  - "Subagent Handoff Packet (YAML wire format)"
```

---

## Human Summary (Layer 1 — What Lives Where & Why)

Every file added by KobeanSkills v0.3 has **one clear job** and **never collides on upgrades**:
1. **`.kobean/project.yaml` (Auto-Created Once):** Stores your repo's detected tech stack, test commands, preferred human explanation style (`persona`), and custom folder mappings for roles.
2. **`.kobean/memory.yaml` (Self-Learned Rules, Capped at 30):** Stores concise lessons learned from bugs, code reviews, and user feedback—tagged by topic (`ui`, `api`, `db`, etc.) so agents only read what matters for their task.
3. **`DESIGN.md` (Visual Identity Contract):** Compatible with Google Labs `design.md` and `VoltAgent/awesome-design-md`. Holds typography, tinted neutrals, border-radius math, and motion tokens cleanly separated from `PRODUCT.md` copy rules.
4. **`roles/<role>.yaml` (v2 Portable Specialist Contracts):** Adds `escalates_to`, `max_retries`, and `memory_scopes` to all 24 roles while removing hardcoded repo paths.

---

## 1. `.kobean/project.yaml` Schema (Auto-Profile & Role Overlay)

Created automatically by `kobean init` on first run; **never overwritten** on `kobean init --upgrade`.

```yaml
schema_version: 1
project:
  name: "my-app"                          # Inferred from package.json / Cargo.toml / directory name
  archetype: "fullstack-web"              # fullstack-web | backend-api | cli-library | mobile-app | monorepo
  persona: "auto"                         # auto | executive | designer | engineer
stack:
  languages: ["typescript"]               # typescript | javascript | python | go | rust | swift
  frameworks: ["nextjs", "react", "tailwind"]
  package_manager: "bun"                  # bun | pnpm | npm | yarn | uv | cargo | go | swiftpm
  commands:
    test: "bun test"
    lint: "bun run lint"
    typecheck: "tsc --noEmit"
    dev: "bun run dev"
ui:
  design_spec: "DESIGN.md"                # Primary visual token file
  product_spec: "PRODUCT.md"              # Optional voice & domain context
  component_style: "shadcn-radix"         # shadcn-radix | base-ui | custom-css | swiftui | none
  dev_url: "http://localhost:3000"
role_overrides:
  # Merged cleanly on top of .kobean/roles/<role>.yaml at runtime & in `kobean role verify`
  frontend:
    writes_add: ["apps/web/src/**", "packages/ui/src/**"]
    forbidden_add: ["apps/api/**"]
  backend:
    writes_add: ["apps/api/src/**"]
```

### Validation Invariants (`project.yaml`)
- `persona` MUST be one of `auto`, `executive`, `designer`, `engineer` (defaults to `auto`).
- `role_overrides.<role>.writes_add` MUST NOT intersect with another parallel build role's effective `writes` set.

---

## 2. `.kobean/memory.yaml` Schema (Bounded, Scoped Self-Learning)

Created on demand or during `kobean init`; preserved across upgrades; **hard-capped at `max_entries: 30`**.

```yaml
schema_version: 1
max_entries: 30
compaction_policy: "dedupe-and-promote-to-constitution"
entries:
  - id: "MEM-001"
    scope: "ui"                           # global | ui | api | db | auth | test | build | ci
    trigger: "Building modals, drawers, or popovers"
    rule: "Always use native <dialog> or Radix Dialog primitives; never attach manual document keydown Escape listeners."
    source: "kb-debug:esc-focus-trap-bug" # user-correction | kb-debug:<slug> | kb-review:<slug>
    confidence: "high"                    # high | medium
    hits: 3                               # Incremented when reinforced; >= 5 candidates for constitution.md
    created_at: "2026-11-30"
```

### Validation & Lifecycle Invariants (`memory.yaml`)
- `entries.length <= 30`. Adding entry `#31` requires running `kobean memory compact` first.
- `scope` MUST belong to the closed enum: `global`, `ui`, `api`, `db`, `auth`, `test`, `build`, `ci`.
- Every `rule` MUST be a single actionable imperative sentence (`<= 200` characters) with zero multi-paragraph prose.
- **Scoped Injection:** A role only loads `entries` where `entry.scope == "global"` OR `entry.scope` is listed in the role's `memory_scopes` array.

---

## 3. `DESIGN.md` Schema (`google-labs-code/design.md` Compatible)

Scaffolded from `templates/DESIGN.md` when missing; drop-in compatible with `VoltAgent/awesome-design-md` brand files.

```markdown
# Design System: <Brand / Project Name>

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
```

---

## 4. Role Contract v2 Schema (`roles/*.yaml`)

Upgrades all 24 YAML files in `roles/` while preserving backward readability.

```yaml
name: frontend
title: Senior Frontend Engineer (Web UI & Design Systems)
phase: build                              # onboard | spec | plan | design | build | debug | review | ship
subagent_type: self                       # self | research
model_tier: pro                           # flash_lite | flash | pro
escalates_to: architect                   # NEW: architect | po | security | user
max_retries: 3                            # NEW: circuit breaker before mandatory escalation
memory_scopes: ["global", "ui", "test"]   # NEW: selective injection from .kobean/memory.yaml
mission: >-
  Implement accessible, minimalist UI components, routes, state, and component
  tests for a claimed Beads issue using Red-Green-Refactor TDD and Ponytail economy.
reads:
  - ".kobean/constitution.md"
  - ".kobean/project.yaml"
  - "DESIGN.md"
  - "PRODUCT.md"
  - "specs/*/spec.md"
  - "specs/*/plan.md"
  - "contracts/**"
  - "src/types/**"
writes:
  - "src/web/**"
  - "src/components/**"
  - "src/styles/**"
  - "src/utils/**"
  - "src/types/**"
  - "src/App.tsx"
  - "src/main.tsx"
  - "src/index.css"
  - "index.html"
  - "app/**"
  - "tests/web/**"
forbidden:
  - "src/data/**"
  - "src/content/**"
  - "src/server/**"
  - "src/db/**"
  - "migrations/**"
  - ".github/**"
tools:
  - bd
  - read_file
  - write_file
  - edit_file
  - run_command
  - call_mcp_tool
doctrine:
  - ponytail-full
  - tdd-red-green-refactor
  - impeccable-craft
references:
  - "stacks/nextjs.md"
  - "design/impeccable-taste.md"
  - "design/optical-motion.md"
  - "checklists/wcag.md"
  - "checklists/ui-gates.md"
  - "checklists/perf-budgets.md"
done_when:
  - "Failing test written first (Red), minimal implementation passes (Green), refactored cleanly"
  - "All 4 UI states (loading, empty, error, populated) and :focus-visible keyboard navigation work"
  - "kobean role verify frontend && kobean ui check exit with code 0"
  - "Beads issue closed via bd close <id> --reason '...'"
output: "Compact YAML Handoff Packet (7 fields: status, role, bead, files_touched, verification, next_role, skipped_and_risk)"
```

---

## 5. Subagent Compact Handoff Wire Packet (AI-to-AI Schema)

Returned by any subagent (`invoke_subagent`, `run_workflow`, `swarm`) to the parent coordinator—zero conversational prose allowed:

```yaml
handoff:
  status: "DONE"                          # DONE | BLOCKED | ESCALATE
  role: "frontend"
  bead: "bd-a1b2"
  retries_used: 1
  files_touched:
    - "src/components/InviteModal.tsx"
    - "tests/web/InviteModal.test.tsx"
  verification:
    tests: "PASS (14/14)"
    role_verify: "PASS (0 violations)"
    ui_check: "PASS (0 errors, 0 warnings)"
  next_role: "reviewer"                   # Or escalates_to target when BLOCKED/ESCALATE
  skipped_and_risk: "Skipped bulk CSV paste in modal (out of spec); residual risk: >50 emails require sequential entry."
  learned_candidate: null                 # Optional 1-line { scope, trigger, rule } for .kobean/memory.yaml
```
