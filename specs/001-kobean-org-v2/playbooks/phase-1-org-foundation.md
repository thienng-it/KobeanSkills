# Phase 1 Playbook: Multi-Agent Org Foundation, Auto-Sense `init` & `role verify`

```yaml
phase: 1
depends_on: []
roles_active: ["architect", "backend"]
estimated_tasks: 5
target_files:
  create:
    - "templates/project.yaml"
    - "tests/helpers.js"
    - "tests/init-and-status.test.js"
    - "tests/role-verify.test.js"
  modify:
    - "roles/*.yaml"
    - "bin/kobean.js"
    - "init.sh"
    - "setup.sh"
```

---

## Goal (Plain Summary)
Make all 24 specialist roles portable and organization-aware (`escalates_to`, `max_retries`, `memory_scopes`), upgrade `kobean init` so it auto-detects any repository's tech stack without wiping user customizations on updates, and ship `kobean role verify` + `kobean status`.

---

## Step-by-Step Execution Checklist

### Step 1.1 — Clean & Upgrade All 24 `roles/*.yaml` Contracts
1. Remove leaked repository-specific write paths:
   - `roles/frontend.yaml`: remove `src/test/components.test.tsx` and `src/test/audio.test.ts`; add `src/styles/**` to `writes:` and `"DESIGN.md"` + `".kobean/project.yaml"` to `reads:`.
   - `roles/content-architect.yaml`: remove `scripts/export-curriculum.mjs` and `src/test/data.test.ts` (rely on `tests/data/**`).
   - `roles/mobile.yaml`: remove `scripts/build-macos-app.sh`.
   - `roles/ui-ux-designer.yaml`: add `"DESIGN.md"` to both `reads:` and `writes:`.
2. Add the 3 v2 governance fields (`escalates_to`, `max_retries`, `memory_scopes`) to all 24 role YAML files per the exact table in `contracts/agent-protocols.md` §3.
3. Standardize `output:` across all 24 roles to require the **7-field Compact YAML Handoff Packet** (`status`, `role`, `bead`, `files_touched`, `verification`, `next_role`, `skipped_and_risk`).

### Step 1.2 — Create `templates/project.yaml`
Create `templates/project.yaml` matching `data-model.md` §1 with sensible defaults (`persona: "auto"`, `design_spec: "DESIGN.md"`, `product_spec: "PRODUCT.md"`, `role_overrides: {}`).

### Step 1.3 — Write Failing Tests First (Red Phase)
Create `tests/helpers.js`, `tests/init-and-status.test.js`, and `tests/role-verify.test.js`:
- **Test 1 (`init` auto-sense):** Running `kobean init` on a temp dir containing a Next.js + Tailwind + Vitest `package.json` creates `.kobean/project.yaml` with `frameworks: ["nextjs", "react", "tailwind"]`, `commands.test: "npx vitest run"` (or `npm test`).
- **Test 2 (`init --upgrade` safety):** Modifying `.kobean/project.yaml`, `.kobean/memory.yaml`, `.kobean/mcp.json`, and `DESIGN.md`, then re-running `kobean init --upgrade`, updates `.kobean/doctrine.md` while leaving all 4 customized files byte-identical.
- **Test 3 (`role verify` enforcement):**
  - `frontend` modifying `src/components/Button.tsx` -> exit `0`.
  - `frontend` modifying `migrations/001.sql` (`forbidden`) -> exit `1` with offending file & `escalates_to: architect`.
  - `frontend` creating untracked `src/server/secret.ts` -> exit `1`.
  - `reviewer` (`subagent_type: research`, `writes: []`) modifying any file -> exit `1`.
  - `role_overrides.frontend.writes_add: ["apps/web/**"]` in `.kobean/project.yaml` permits `apps/web/page.tsx` -> exit `0`.

### Step 1.4 — Implement `init`, `status`, and `role verify` in `bin/kobean.js` + `init.sh` (Green Phase)
1. Add `globToRegExp(pattern)` utility supporting `**`, `*`, `?`, and normalized POSIX slashes.
2. Add `detectProjectProfile(targetDir)` inspecting `package.json`, lockfiles, `go.mod`, `Cargo.toml`, `pyproject.toml`, `Package.swift`, and `apps/*` / `packages/*`.
3. Update `runInit(targetDirArg, flags)` (`bin/kobean.js:781`) to preserve protected user files, generate `.kobean/project.yaml` and `.kobean/memory.yaml` if missing, support `--persona <p>` and `--upgrade`, and print the 3-line **Next-Action Compass**.
4. Update `init.sh` to delegate to `node "${SCRIPT_DIR}/bin/kobean.js" init` when `node` is on `PATH`, retain POSIX bash fallback guarding `.kobean/{project.yaml,memory.yaml,mcp.json,constitution.md}`, and update stale comment (`10 entry skills, 24 role contracts`).
5. Implement `runStatus(targetDir, flags)` and `runRoleVerify(roleName, targetDir, flags)` per `contracts/cli-commands.md` §2–3.

### Phase 1 Exit Gate
```bash
node --test tests/init-and-status.test.js tests/role-verify.test.js
./scripts/lint.sh
```
