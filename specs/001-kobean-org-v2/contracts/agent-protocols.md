# Multi-Agent Governance, Persona & Token Economy Protocols — KobeanSkills v0.3

```yaml
# === AI MACHINE CONTRACT (LAYER 2 HEADER) ===
artifact: "specs/001-kobean-org-v2/contracts/agent-protocols.md"
target_files:
  - "doctrine.md"
  - "rules/AGENTS.md"
  - "skills/kb-router/SKILL.md"
  - "skills/kb-*/SKILL.md"
protocols:
  - "3-Tier Context & Token Budget Matrix"
  - "Persona-Adaptive Dual-Layer Output Matrix"
  - "24-Role Escalation & Circuit-Breaker Matrix"
  - "Self-Learning Capture & Scoped Injection Protocol"
```

---

## Human Summary (Layer 1 — How Agents Collaborate Smarter & Cheaper)

1. **Right-Sized Token Spending:** A 10-line CSS fix no longer loads 5 architecture manuals. Agents classify every prompt into **Micro (~300 tokens)**, **Standard (~1.2k tokens)**, or **Deep (subagent fan-out)** before reading extra files.
2. **Tailored Human Language:** Explanations automatically match who is reading (`executive`, `designer`, `engineer`, or `auto` hybrid) while keeping exact schemas underneath for subagents.
3. **Zero Infinite Loops:** Every role knows who its manager is (`escalates_to`) and stops after at most **3 failed test attempts** or **2 review-fix cycles** to escalate cleanly with options.

---

## 1. 3-Tier Context & Token Budget Matrix (`kb-router` & `doctrine.md`)

Before reading reference checklists or spawning subagents, `kb-router` classifies the turn into one of 3 budget tiers:

| Budget Tier | Trigger Criteria | Files Loaded Into Context | Orchestration & Model | Estimated Overhead |
| :--- | :--- | :--- | :--- | :--- |
| **Tier A: `Micro`** | `<= 20` lines, 1 file, clear bug/tweak, zero schema/auth impact | `AGENTS.md` (already in system) + `.kobean/project.yaml` + matching `memory.yaml` scope | **Level 1 Inline** (`inherit` / `flash`) — skip `spec.md` & `plan.md` | **~250–400 tokens** |
| **Tier B: `Standard`** | `1–3` files, single specialist role, clear feature slice or UI polish | Tier A + active `roles/<role>.yaml` + **1** matching stack/design reference (`optical-motion.md` OR `nextjs.md`) | **Level 1 Inline** or **1 targeted subagent** | **~1,000–1,500 tokens** |
| **Tier C: `Deep`** | Multi-file feature, ambiguous scope, auth/payments/DB migration, or PR review | Orchestrator reads **Layer 2 YAML headers only**; noisy exploration/audits delegated to `flash`/`flash_lite` `research` subagents returning 7-field YAML handoff packets | **Level 2–4** (`invoke_subagent`, `run_workflow`, or `swarm`) | **Main context stays `< 2.5k` tokens regardless of repo size** |

### Hard Token-Saving Rules for All Skills
1. **Never quote unchanged files back to the user or orchestrator.** Cite `[basename](file:///abs/path#L10-L25)` instead.
2. **Layer-2-Only Subagent Reads:** When `frontend` or `backend` reads `specs/NNN/spec.md` or `plan.md`, it parses the YAML contract + its assigned scenario/files rather than re-summarizing Layer 1 prose.
3. **Warm Subagent Reuse (`send_message`):** During review-fix cycles, message the existing warm `frontend`/`backend` subagent by `conversationId` rather than spawning a cold replacement that must re-read the codebase.

---

## 2. Persona-Adaptive Dual-Layer Output Matrix

Configured via `project.persona` in `.kobean/project.yaml` (or overridden per prompt, e.g., *"explain for PM"*):

| Persona Mode | Layer 1 (Human Top View — Max 12–15 Lines) | Visual Diagram Style (`kb-atlas` / `kb-spec`) | Layer 2 (AI Machine Contract) |
| :--- | :--- | :--- | :--- |
| **`auto`** *(Default)* | 5 plain-English business bullets (Goal, Happy Path, Edge Cases, Risk, Next Step) | `<= 12`-node Business Flow (`flowchart LR`) | Full YAML/OpenAPI/TS contract block below separator |
| **`executive`** *(Founder / PM)* | Outcome-led summary: User value, business rules, failure recovery, scope cuts. Zero framework/AST jargon. | Customer Journey / Decision Flow | Collapsed `<details><summary>Technical & AI Contract</summary>...</details>` |
| **`designer`** *(UI/UX / Product)* | User states (`loading`, `empty`, `error`, `populated`), screen rhythm, token impact, interaction feel, WCAG notes. | Screen State Machine (`stateDiagram-v2`) | `DESIGN.md` token deltas + component contract |
| **`engineer`** *(Tech Lead / Dev)* | Invariants, blast radius, concurrency/latency trade-offs, test assertions, skipped shortcuts. | Sequence / C4 Component / ERD (`<= 15` nodes) | Exposed inline YAML/OpenAPI/SQL + `file:start-end` links |

---

## 3. Complete 24-Role Organization Chart, Escalation & Scoped Memory Matrix

Every role in `roles/*.yaml` will be updated to enforce this exact organizational hierarchy:

| Phase | Role (`roles/<name>.yaml`) | Subagent | Tier | `escalates_to` | `max_retries` | `memory_scopes` |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- |
| **Onboard** | `explorer` | `research` | `flash` | `architect` | `2` | `["global"]` |
| **Spec** | `po` | `self` | `pro` | `user` | `2` | `["global"]` |
| **Spec** | `threat-modeler` | `self` | `pro` | `security` | `2` | `["global", "auth", "api"]` |
| **Plan** | `architect` | `self` | `pro` | `po` | `2` | `["global", "api", "db", "build"]` |
| **Plan** | `api-designer` | `self` | `pro` | `architect` | `2` | `["global", "api", "auth"]` |
| **Plan/Build** | `data-engineer` | `self` | `pro` | `architect` | `3` | `["global", "db", "test"]` |
| **Design** | `ui-ux-designer` | `self` | `pro` | `po` | `2` | `["global", "ui"]` |
| **Atlas** | `atlas-architect` | `self` | `pro` | `architect` | `2` | `["global"]` |
| **Build** | `frontend` | `self` | `pro` | `architect` | `3` | `["global", "ui", "test"]` |
| **Build** | `content-architect` | `self` | `pro` | `po` | `3` | `["global", "test"]` |
| **Build** | `backend` | `self` | `pro` | `architect` | `3` | `["global", "api", "db", "auth", "test"]` |
| **Build** | `mobile` | `self` | `pro` | `architect` | `3` | `["global", "ui", "build", "test"]` |
| **Build** | `ml-engineer` | `self` | `pro` | `architect` | `3` | `["global", "api", "test"]` |
| **Build** | `devops` | `self` | `pro` | `architect` | `3` | `["global", "build", "ci"]` |
| **Build** | `refactorer` | `self` | `pro` | `architect` | `3` | `["global", "build", "test"]` |
| **Debug** | `debugger` | `self` | `pro` | `architect` | `3` | `["global", "ui", "api", "db", "auth", "test", "build"]` |
| **Review** | `reviewer` | `research` | `pro` | `architect` | `2` | `["global", "ui", "api", "db", "auth", "test"]` |
| **Review** | `security` | `research` | `pro` | `user` | `2` | `["global", "auth", "api", "db", "ci"]` |
| **Review** | `supply-chain` | `research` | `flash` | `security` | `2` | `["global", "build", "ci"]` |
| **Review** | `performance` | `research` | `flash` | `architect` | `2` | `["global", "ui", "api", "db"]` |
| **Review** | `a11y-auditor` | `research` | `flash` | `ui-ux-designer` | `2` | `["global", "ui"]` |
| **Review** | `qa` | `self` | `pro` | `po` | `3` | `["global", "ui", "api", "test"]` |
| **Ship** | `tech-writer` | `self` | `flash` | `po` | `2` | `["global"]` |
| **Ship** | `release-manager` | `self` | `flash` | `devops` | `2` | `["global", "build", "ci"]` |

### Deadlock & Circuit-Breaker Rules (`doctrine.md` Section 5.4)
1. **Test Failure Cap (`max_retries: 3`):** If a build/debug role fails to get tests green after 3 distinct hypotheses/edits, it MUST stop editing, emit `status: "ESCALATE"`, and hand off root-cause evidence to `escalates_to`.
2. **Review-Fix Ping-Pong Cap (`2` cycles):** If `reviewer`/`security`/`a11y-auditor` and a build role disagree or fail to resolve a finding after 2 rounds, the orchestrator halts automatic retries and surfaces a crisp 2-option trade-off to `architect` or the **User**.
3. **Cross-Boundary Discovery:** If `frontend` discovers a bug in `src/server/**` (`forbidden`), it MUST NOT patch `src/server/**`; it emits `status: "BLOCKED"` (or completes the mocked UI boundary and requests a `backend` handoff).

---

## 4. Safe Self-Learning Protocol (`.kobean/memory.yaml`)

To ensure high signal and zero hallucinated rules:

1. **When to Capture a Learning Candidate:**
   - **Automatic High-Confidence Capture:** Explicit user correction (*"Always use X instead of Y in this repo"*) -> run `kobean memory add` immediately and confirm in 1 line.
   - **Proposed Capture (1-Line Confirmation):** Non-obvious repo-specific root cause uncovered by `kb-debug` or `kb-review` -> include `learned_candidate` in handoff packet and ask user: *"Save repo rule to `.kobean/memory.yaml` (`[scope]`): '<rule>'? (y/N)"* (or recommend `/learn` when user wants global cross-repo persistence).
2. **What Must NEVER Be Saved to `memory.yaml`:**
   - Temporary task state (belongs in `.beads/`).
   - Generic programming truisms already in `doctrine.md` or stack checklists.
   - Secrets, tokens, URLs with credentials, or customer PII.
3. **Next-Action Compass Footer (Mandatory on Human Replies):**
   Every `kb-*` turn ends with a single scannable compass line:
   > **Next Compass:** `<Primary recommended command/step>` · *Alt:* `<Optional alternative>`
