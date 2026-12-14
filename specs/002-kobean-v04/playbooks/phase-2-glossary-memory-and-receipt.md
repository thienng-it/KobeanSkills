# Playbook — Wave 2: Ubiquitous Glossary, 2-Tier Memory v2, Freeze CLI, PR Evidence Receipt & 3 MCP Presets

```yaml
wave: 2
spec_ref: "specs/002-kobean-v04/spec.md"
scenarios_covered: ["SC-02", "SC-03", "SC-04", "SC-06"]
threats_mitigated: ["T-04", "T-05", "T-06"]
roles: ["backend", "architect"]
```

## 1. Red Phase (Write Failing Tests First)

Create `tests/glossary-freeze-receipt.test.js`:
1. **`kobean freeze` & `role verify` highest-precedence denial (`T-04`):**
   - Add `freeze: ["src/components/locked/**"]` via `kobean freeze add "src/components/locked/**"`.
   - Modify `src/components/locked/Button.tsx` (normally allowed by `frontend` `writes: ["src/components/**"]`).
   - Assert `kobean role verify frontend --json` exits `1` with `FREEZE_VIOLATION`.
2. **`kobean glossary` CRUD & upgrade preservation:**
   - `kobean glossary add "PR Receipt" "Commit-bound check table"` writes to `.kobean/project.yaml`, lists cleanly in JSON, and survives `kobean init --upgrade`.
3. **`kobean memory` v2 (`index`, `hit`, `mine`, backward-compat v1 `"high"`):**
   - Assert v1 `confidence: "high"` parses as `0.85`; `kobean memory hit MEM-001` increments `hits` and bumps confidence to `0.90`.
   - Assert `kobean memory index --scope ui` outputs compact 1-line trigger cues without full rule bodies.
   - Assert `kobean memory mine sample-fail.log --json` outputs sanitized candidate proposals without modifying `.kobean/memory.yaml` (`T-06`).
4. **`kobean pr-receipt` & 48 MCP presets (`T-05`):**
   - Assert `kobean pr-receipt --json` binds `headSha` (40-char), `inputHash` (`sha256:...`), `dirtyWorkingTree`, and gate verdicts.
   - Assert `MCP_PRESETS` includes `headroom`, `claude-mem`, and `rea` (`48` total presets).

## 2. Green Phase (Implementation)

1. **`templates/{project.yaml,memory.yaml,PULL_REQUEST_TEMPLATE.md}` (`architect`):**
   - Update templates to schema v2 (`concise`, `freeze`, `glossary`, float `confidence`, PR Evidence Receipt table).
2. **`bin/kobean.js` (`backend`):**
   - Upgrade `parseProjectYaml` / `serializeProjectYaml` for `concise`, `freeze`, and `glossary`.
   - Implement `runFreeze`, `runGlossary`, `runPrReceipt`, and `freeze:` precedence in `runRoleVerify`.
   - Upgrade `parseMemoryYaml` / `runMemory` with float confidence, `index`, `hit`, and proposal-only `mine`.
   - Add `headroom`, `claude-mem`, and `rea` under `'Agent Optimization & RE'` in `MCP_PRESETS`.
3. **`doctrine.md` & `skills/kb-{router,spec,plan,build,debug,review,git,ship}/SKILL.md`:**
   - Wire `glossary` capture in `kb-spec`, `memory index` progressive loading in `kb-router`/`kb-build`, GSD Wave Execution + 8-field `input_hash` handoff in `doctrine.md`/`kb-build`, optional 2nd-model cross-review in `kb-review`, and `kobean pr-receipt` in `kb-git`/`kb-ship`.

## 3. Exit Gate
- `node --test tests/glossary-freeze-receipt.test.js` -> `PASS`
- `node bin/kobean.js budget` -> `PASS` (`<= 1,800` passive tokens)
