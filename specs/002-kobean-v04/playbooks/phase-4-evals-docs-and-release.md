# Playbook — Wave 4: Empirical Skill Evals, Context-Bill CI Gate, Docs Portal & `v0.4.0` Release

```yaml
wave: 4
spec_ref: "specs/002-kobean-v04/spec.md"
scenarios_covered: ["SC-01", "SC-06"]
roles: ["qa", "tech-writer", "release-manager"]
```

## 1. Empirical Skill & Gate Benchmark Harness (`evals/`)

Inspired by `garrytan/gstack-evals` (*"measure every gate; delete what loses"*) and `addyosmani/agent-skills/evals`:
1. Create `evals/cases/core-v04-cases.json` with deterministic seeded test corpora:
   - **Suite 1 (`context-bill`):** Passive token overhead (`<= 1,800t`) & progressive 2-tier `memory index` vs. full memory dump (`>= 5x` token reduction).
   - **Suite 2 (`shield-catch`):** Planted prompt-injection, bidi-unicode, `curl | sh` MCP, and secret-leak fixtures (`100%` recall, `0%` false positives on clean repo).
   - **Suite 3 (`freeze-and-role`):** Planted `freeze:` & cross-role diff violations (`100%` block rate).
   - **Suite 4 (`ui-and-atlas-slop`):** Planted AI-slop UI fixtures & overlapping/clipped SVG diagrams (`100%` detection).
2. Create `evals/run-evals.js` (zero-dependency Node script) that executes all 4 suites, prints a compact scorecard table + `--json` output, and exits `1` if any precision/recall threshold drops below `1.0`.

## 2. CI Linter & Package Wiring

1. **`scripts/lint.sh`:**
   - Invoke `node bin/kobean.js budget` and `node bin/kobean.js shield` as mandatory hard checks at the end of `scripts/lint.sh`.
   - Verify `templates/project.yaml`, `templates/memory.yaml`, and `evals/run-evals.js` exist (note: keep `evals/` outside `skills/`, `roles/`, `references/`, `templates/` air-gapped content folders!).
2. **`package.json`:**
   - Bump `"version": "0.4.0"`.
   - Add `"eval": "node evals/run-evals.js"` and update `"check": "./scripts/lint.sh && node --test tests/*.test.js && node evals/run-evals.js"`.

## 3. Provenance, Docs & GitHub Pages Portal Refresh

1. **`SOURCES.md`:** Record audited commits & licenses for newly distilled upstreams (`garrytan/gstack`, `juliusbrussee/caveman`, `multica-ai/andrej-karpathy-skills`, `mattpocock/skills`, `affaan-m/ecc`, `cathrynlavery/diagram-design`, `open-gsd/gsd-core`, `gsd-build/context-packet`, `headroomlabs-ai/headroom`, `thedotmack/claude-mem`, `morluto/rea`) and updated pins for `archify`, `taste-skill`, `ui-ux-pro-max-skill`, `Understand-Anything`, `addyosmani/agent-skills`.
2. **`README.md`, `GUIDE.md`, `DOGFOOD.md`, `docs/index.html`:**
   - Update version badge & CLI showcase to `v0.4.0` (`48` MCP presets, `budget`, `shield`, `freeze`, `glossary`, `pr-receipt`, Editorial Atlas `diagnose`, Empirical `evals/`).
   - Verify `node bin/kobean.js ui check docs --strict` passes with `0` errors and `0` warnings.

## 4. Final Hard Ship Gates (`v0.4.0`)

```bash
npm run check
node bin/kobean.js ui check docs --strict
node bin/kobean.js pr-receipt --markdown
betterleaks dir .
./scripts/install.sh
```
