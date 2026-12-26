# Running KobeanSkills with Local Models (Ollama, LM Studio & vLLM)

KobeanSkills is **100% offline-capable** (`1,185t` passive overhead, `~60ms` deterministic CLI gates, `0` npm dependencies), making it an ideal harness for local coding models with smaller context windows (`16K–64K`).

---

## 1. Check Your Local Runtime

Run the built-in local detector to inspect installed runtimes and loaded models:

```bash
bunx github:thienng-it/KobeanSkills doctor --local
```

This checks:
- **Ollama** CLI and API (`http://localhost:11434`, override with `OLLAMA_HOST`)
- **LM Studio** local server (`http://localhost:1234/v1`, override with `LMSTUDIO_URL`)
- **vLLM / OpenAI-compatible** endpoint (`OPENAI_BASE_URL` if set)

---

## 2. Recommended Local Models by Tier

| Role / Tier | Recommended Size | Examples | Min Context |
| :--- | :---: | :--- | :---: |
| **Tier A (`Micro`) & Scouts** (`explorer`, `tech-writer`, `supply-chain`) | **7B–14B** | `qwen2.5-coder:14b`, `qwen3:14b`, `gemma3:12b` | `16K+` |
| **Tier B (`Standard`) Builders** (`frontend`, `backend`, `debugger`, `qa`) | **24B–32B+** | `qwen2.5-coder:32b`, `qwen3-coder:30b`, `devstral:24b`, `deepseek-r1:32b` | `32K+` |
| **Tier C (`Deep`) High-Judgment** (`architect`, `threat-modeler`, `security`, `reviewer`) | **32B–70B+ or Cloud `pro`** | Local `70B+` or hybrid cloud `pro` model | `64K+` |

---

## 3. Connect Your Agent CLI

### Option A: Claude Code + Ollama (Anthropic-Compatible API)

Ollama `v0.14+` and LM Studio expose an Anthropic-compatible `/v1/messages` endpoint:

```bash
# 1. Start Ollama and pull a coding model
ollama pull qwen2.5-coder:32b

# 2. Launch Claude Code against your local model
ANTHROPIC_BASE_URL="http://localhost:11434" \
ANTHROPIC_AUTH_TOKEN="ollama" \
claude --model qwen2.5-coder:32b
```

Optional: export 2–3 high-frequency Kobean roles as native `.claude/agents/` files:

```bash
bunx github:thienng-it/KobeanSkills roles export --host claude --roles reviewer,frontend,debugger
```

### Option B: OpenAI Codex CLI + Ollama / LM Studio / vLLM

Add a local provider to `~/.codex/config.toml` (keeping your existing cloud profile intact):

```toml
[model_providers.ollama]
name = "Ollama Local"
base_url = "http://localhost:11434/v1"
wire_api = "chat"

[profiles.local]
model_provider = "ollama"
model = "qwen2.5-coder:32b"
```

Run Codex locally with KobeanSkills active:

```bash
codex --profile local
```

Optional: export selected roles as native `.codex/agents/*.toml`:

```bash
bunx github:thienng-it/KobeanSkills roles export --host codex --roles reviewer,backend
```

### Option C: OpenCode, Cline, Roo Code, or Continue

Point your editor agent's rules to `.kobean/rules/AGENTS.md` (created by `kobean init`) and run Kobean's deterministic verification commands in terminal:

```bash
npx github:thienng-it/KobeanSkills role verify frontend
npx github:thienng-it/KobeanSkills shield --strict
npx github:thienng-it/KobeanSkills ui check --strict
npx github:thienng-it/KobeanSkills pr-receipt --markdown
```

---

## 4. Recommended Hybrid Workflow (70–85% Lower Cloud Spend)

1. **Plan & Threat-Model (`kb-spec`, `kb-plan`):** Use cloud `pro` (or 70B+ local) to lock `spec.md`, `glossary:`, and `.beads/` waves.
2. **Build & Test (`kb-build`, `kb-debug`, `kb-ui`):** Run local `14B–32B` models on small, bounded `.beads/` slices backed by TDD and `kobean role verify`.
3. **Final Gate (`kb-review`, `kb-git`):** Run offline `kobean shield`, `betterleaks`, `npm test`, and `kobean pr-receipt`, plus an optional cloud `pro` diff review before merging.

---

## 5. Protecting Small Local Windows (`16K–32K`) with `v0.5.0`

- **Fast-Path Doctrine (`doctrine-core.md`):** Reads only `482 / 600` tokens on `Tier A / B` tasks instead of loading the entire `doctrine.md`.
- **Loss-Aware Log Tee (`kobean exec -- <cmd>`):** Prevents `4,000`-line test or compiler dumps from overflowing `16K–32K` local context windows by storing full secret-redacted output in `0700 ~/.kobean/logs/` and returning `<= 25` high-signal lines (`27.24×` compression).
- **Deterministic Harness (`kobean harness sync`):** Keeps MCP schemas pinned and alphabetically sorted so llama.cpp / Ollama KV caches stay warm across turns.
- **Cloud Budget Survival Mode (`kobean budget mode survival`):** When team cloud spend nears the `$900` hard cap, keep cloud endpoints strictly for warm-cache diffs while offloading routine builds and scouts to local `14B–32B` models.

