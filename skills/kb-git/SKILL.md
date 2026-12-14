---
name: kb-git
description: >-
  Git branch lifecycle, Karpathy surgical diff checks, conventional commits,
  rebase, clean push, and GitHub PR workflows with kobean shield, kobean budget,
  and commit-bound kobean pr-receipt evidence.
---

# `kb-git` — Git & Pull Request Engineering Workflows

Distilled from **Addy Osmani** (`git-workflow-and-versioning`), **Superpowers** (`finishing-a-development-branch`), **Trail of Bits** (`agentic-actions-auditor`), and **Conventional Commits**.

## Active Roles Loaded by This Skill
- [`~/.kobean/roles/release-manager.yaml`](../../roles/release-manager.yaml) *(Git lifecycle, SemVer, commit hygiene, PR coordination)*
- [`~/.kobean/roles/devops.yaml`](../../roles/devops.yaml) *(CI check verification, remote push safety)*

---

## Core Capabilities & Procedures

### 1. Branch Lifecycle Management
* **Create Feature Branch:**
  ```bash
  git fetch origin
  git checkout -b <type>/<slug> origin/main # or origin/master
  ```
  *Allowed prefixes:* `feat/`, `fix/`, `refactor/`, `perf/`, `docs/`, `chore/`.
* **Rename Current Branch:**
  ```bash
  git branch -m <type>/<new-slug>
  ```
* **Safe Local Delete:**
  ```bash
  git branch -d <branch-name>
  ```
* **Remote Branch Delete:**
  ```bash
  git push origin --delete <branch-name>
  ```
* **Safety Invariant:** Never delete, force-push to, or rename protected default branches (`main`, `master`).

---

### 2. Atomic Conventional Commits
Before every commit, run pre-commit trust & hygiene checks:
1. **Secrets, Shield & Budget Gate:** Confirm `betterleaks dir . -v` and `kobean shield` pass (`0` critical/high findings); run `kobean budget` whenever agent rules or skills changed.
2. **Surgical Diff Check:** Inspect `git status` and `git diff` to verify zero collateral formatting/import churn and zero `freeze:` violations (avoid blanket `git add -A`).
3. **Commit Structure:**
   ```text
   <type>(<scope>): <concise imperative summary>

   [optional details explaining motivation and architectural decisions]

   [optional reference to issue or Beads task: Closes #123]
   ```

---

### 3. Rebase on Default Branch (`main` / `master`)
Maintain linear history and eliminate unnecessary merge commits:
```bash
git fetch origin
git rebase origin/main # or origin/master
```
* **Conflict Resolution Protocol:**
  1. Inspect conflicted files with `git status`.
  2. Open conflicted files, resolve markers (`<<<<<<<`, `=======`, `>>>>>>>`), and run tests to verify correctness.
  3. Stage resolved files: `git add <file>`.
  4. Continue rebase: `git rebase --continue`.
  5. If needed, cleanly abort with `git rebase --abort`.

---

### 4. Safe Remote Push
* **Initial Upstream Push:**
  ```bash
  git push -u origin <branch-name>
  ```
* **Rebased Feature Branch Update:**
  ```bash
  git push --force-with-lease origin <branch-name>
  ```
* **Iron Law:** Never run raw `--force`. Only use `--force-with-lease` on private feature branches.

---

### 5. Pull Requests with Commit-Bound Evidence Receipts
1. Verify template exists: Check `.github/pull_request_template.md` or `.kobean/templates/PULL_REQUEST_TEMPLATE.md`.
2. **Attach Commit-Bound PR Evidence Receipt (`kobean pr-receipt`):** Once the working tree is clean on the final commit, generate the `HEAD`-bound evidence table (`headSha`, SHA-256 `inputHash`, diff stats, `budget`/`shield`/`ui check`/`atlas check` verdicts, and `--second-model` status) and insert it under `## Commit-Bound PR Evidence Receipt`:
   ```bash
   kobean pr-receipt --markdown
   ```
3. **Optional Material Architecture Delta (`kb-atlas`):** Run `kobean atlas pr-check --json`. If `material: true` (cross-layer topology, schema/migration, API contract, or state-machine change), lightly offer an optional `kb-atlas` (`pr-delta` mode) diagram for the PR description; stay silent on trivial diffs.
4. Open or update PR via GitHub CLI and verify CI checks:
   ```bash
   gh pr create --title "<type>(<scope>): <summary>" --body-file <populated-pr-body.md>
   gh pr checks
   ```

> **Next Compass:** Monitor `gh pr checks` or run `kb-ship` for release notes & tagging · *Alt:* Run `kb-review` if new commits land on the PR.

