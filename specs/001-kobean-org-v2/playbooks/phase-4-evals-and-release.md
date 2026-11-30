# Phase 4 Playbook: Linter v2, Routing Fixtures, Documentation & `v0.3.0` Release Readiness

```yaml
phase: 4
depends_on: [1, 2, 3]
roles_active: ["backend", "qa", "tech-writer", "release-manager"]
estimated_tasks: 4
target_files:
  create:
    - "tests/routing-fixtures.test.js"
  modify:
    - "scripts/lint.sh"
    - "package.json"
    - "README.md"
    - "GUIDE.md"
    - "SOURCES.md"
    - "DOGFOOD.md"
```

---

## Goal (Plain Summary)
Lock in long-term organizational reliability: upgrade `scripts/lint.sh` to detect real prefix/glob overlaps across parallel roles, validate all v2 contracts and templates automatically via `npm test` + `npm run lint`, update user-facing docs cleanly, and prepare `v0.3.0`.

---

## Step-by-Step Execution Checklist

### Step 4.1 — Upgrade `scripts/lint.sh` to v2 Structural & Glob-Intersection Checks
Extend `scripts/lint.sh` (`python3` validator) to enforce:
1. All 24 `roles/*.yaml` contain valid `escalates_to`, `max_retries` (integer `1..5`), and `memory_scopes` (subset of `{"global","ui","api","db","auth","test","build","ci"}`).
2. Zero leaked repo-specific test/script paths in core `roles/*.yaml`.
3. **Real Glob Prefix/Intersection Check** across `parallel_build_roles` (catching e.g. `src/**` vs `src/components/**`, not just identical strings!).
4. Required templates exist and parse cleanly: `templates/{DESIGN.md,PRODUCT.md,project.yaml,memory.yaml,spec.md,plan.md,atlas-explainer.html}`.
5. Zero executable scripts inside `skills/`, `roles/`, `references/`, `templates/`.

### Step 4.2 — Add Structural & Golden Routing Contract Tests (`tests/routing-fixtures.test.js`)
Verify deterministically across the repo:
- Every skill referenced in `kb-router/SKILL.md` exists and declares valid roles.
- Every role's `escalates_to` target is either `"user"` or an existing `roles/<target>.yaml` with zero immediate self-cycles.
- `bin/kobean.js help` documents `init`, `status`, `role`, `ui`, `memory`, `atlas`, `mcp`, `doctor`.

### Step 4.3 — Wire `package.json` Scripts & Update Documentation
1. **`package.json`:** Bump `"version": "0.3.0"`, add `"test": "node --test tests/*.test.js"`, and `"check": "npm run lint && npm test"`.
2. **`README.md` & `GUIDE.md`:** Add concise tables for `kobean status`, `kobean role verify`, `kobean ui check`, `kobean memory`, the 4 new `Design & UI` MCP presets (45+ total connectors), `DESIGN.md` + `PRODUCT.md` workflow, and Persona modes (`auto`, `executive`, `designer`, `engineer`).
3. **`SOURCES.md`:** Credit `google-labs-code/design.md`, `VoltAgent/awesome-design-md`, `emilkowalski/skills`, `jakubkrehel/skills`, `GLips/Figma-Context-MCP`, `benjitaylor/agentation`, `21st-dev/magic-mcp`, and `shadcn-ui/ui`.
4. **`DOGFOOD.md`:** Append the `2026-11-30` v0.3 Org Governance, Minimalist UI/UX & Adaptive Memory iteration entry.

### Step 4.4 — Full End-to-End Verification Gate
```bash
npm run lint
npm test
betterleaks dir . 2>/dev/null || true
node bin/kobean.js doctor
```
