# Feature Specification: <Feature Name>

```yaml
# === AI MACHINE CONTRACT (LAYER 2 HEADER) ===
spec_id: "specs/NNN-<slug>/spec.md"
status: "Draft"                           # Draft | Clarified | Approved | Implemented
date: "YYYY-MM-DD"
mode: "Greenfield"                        # Greenfield | Brownfield Delta
persona: "auto"                           # auto | executive | designer | engineer
owners: ["po"]
security_trigger: false                   # true -> requires specs/NNN-<slug>/threats.md
scenarios:
  - id: "SC-01"
    priority: "P1"
    title: "<Primary user flow>"
```

---

## Layer 1: Human Business Summary

> Calibrate tone to `project.persona` in `.kobean/project.yaml` (`auto` | `executive` | `designer` | `engineer`). Keep under 12–15 lines.

- **Goal:** <What user/business problem this solves in 1 sentence>
- **Happy Path:** <End-to-end outcome in plain language>
- **Key Edge Cases:** <Top failure or boundary behavior>
- **Scope Cuts (Ponytail Ultra):** <What we explicitly said no to>
- **Next Step:** <`kb-plan` or `threat-modeler` if `security_trigger: true`>

```mermaid
flowchart LR
  A["Trigger / User Action"] --> B["Core System Step"]
  B --> C{"Valid?"}
  C -- "Yes" --> D["Observable Outcome"]
  C -- "No" --> E["Safe Error Recovery"]
```

---

## Layer 2: Technical Specification (AI & Engineering Contract)

### 0. Ponytail Ultra Gate ("Should This Exist?")
- **Problem Statement:** What breaks or hurts today if we do nothing?
- **Existing Alternatives Checked:** Can existing code, config, or standard library features solve this with zero new surface area?
- **Smallest Viable Scope:** What did we explicitly cut from the initial idea?

### 1. User Scenarios & Acceptance Criteria

#### SC-01 — <Title> (Priority: P1)
- **Given** <precondition>
- **When** <action>
- **Then** <observable outcome>

### 2. Delta Summary (Brownfield Only — OpenSpec Style)
- **ADDED:** <new endpoints, UI views, tables, or behaviors>
- **MODIFIED:** <existing files/behaviors changing and why>
- **REMOVED:** <deprecated code or features being deleted>

### 3. Edge Cases & Failure Modes
- **Invalid / Empty Input:** <expected behavior>
- **Network / Upstream Failure:** <expected recovery or error state>
- **Concurrency / Race Conditions:** <expected behavior>
- **Security / Trust Boundary:** Does this touch Auth, Payments, PII, or External Secrets? (`Yes -> require threats.md` / `No`)

### 4. Out of Scope
- <explicitly excluded item>
