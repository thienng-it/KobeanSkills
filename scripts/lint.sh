#!/usr/bin/env bash
# lint.sh — Structural, schema, real glob write-isolation, escalation, model-tier, and security linter for KobeanSkills v0.4

set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "${REPO_DIR}"

python3 - <<'PY'
import glob
import os
import re
import sys

errors = []
warnings = []

# 1. Validate entry skills
skill_dirs = sorted(glob.glob("skills/kb-*"))
if len(skill_dirs) != 10:
    errors.append(f"Expected 10 entry skills in skills/kb-*, found {len(skill_dirs)}")

for sdir in skill_dirs:
    folder_name = os.path.basename(sdir)
    skill_md = os.path.join(sdir, "SKILL.md")
    if not os.path.isfile(skill_md):
        errors.append(f"Missing {skill_md}")
        continue
    text = open(skill_md, encoding="utf-8").read()
    m = re.match(r"^---\n(.*?)\n---\n", text, re.S)
    if not m:
        errors.append(f"{skill_md}: missing YAML frontmatter block")
        continue
    fm = m.group(1)
    name_m = re.search(r"^name:\s*(\S+)", fm, re.M)
    desc_m = re.search(r"^description:\s*(.+)", fm, re.M | re.S)
    if not name_m or name_m.group(1) != folder_name:
        errors.append(f"{skill_md}: frontmatter name does not match folder '{folder_name}'")
    if not desc_m:
        errors.append(f"{skill_md}: missing description in frontmatter")
    else:
        desc_clean = re.sub(r"\s+", " ", desc_m.group(1)).strip()
        if len(desc_clean) > 350:
            errors.append(f"{skill_md}: description too long ({len(desc_clean)} chars > 350 budget)")
    if "vendor/" in text:
        errors.append(f"{skill_md}: runtime skill must never reference air-gapped vendor/")

# 2. Security check: zero executable scripts inside skills/, roles/, references/, templates/
for root_dir in ("skills", "roles", "references", "templates"):
    for root, _, files in os.walk(root_dir):
        for f in files:
            if f.endswith((".sh", ".py", ".js", ".mjs", ".ts")) and not f.endswith(".d.ts"):
                errors.append(f"Disallowed executable script in content directory: {os.path.join(root, f)}")

# 3. Validate 24 role contracts (v3 schema)
role_files = sorted(glob.glob("roles/*.yaml"))
if len(role_files) != 24:
    errors.append(f"Expected 24 role YAML files in roles/, found {len(role_files)}")

valid_role_names = {os.path.splitext(os.path.basename(r))[0] for r in role_files}
valid_memory_scopes = {"global", "ui", "api", "db", "auth", "test", "build", "ci"}
leaked_tokens = ("audio.test.ts", "export-curriculum.mjs", "build-macos-app.sh", "CEFR A1-C2", "phonetics/IPA", "voice/audio")

required_keys = [
    "name:", "title:", "phase:", "subagent_type:", "model_tier:",
    "workspace_mode:", "escalates_to:", "max_retries:", "memory_scopes:",
    "when_to_use:", "mission:", "reads:", "writes:", "forbidden:", "tools:",
    "doctrine:", "references:", "done_when:", "output:"
]
referenced_files = set()

parallel_build_roles = {
    "frontend", "content-architect", "backend", "mobile",
    "ml-engineer", "data-engineer", "devops"
}
build_writes = {}

def glob_prefix(pattern: str) -> str:
    p = pattern.strip().lstrip("./")
    for idx, ch in enumerate(p):
        if ch in "*?[":
            return p[:idx].rstrip("/")
    return p

def globs_overlap(g1: str, g2: str) -> bool:
    if g1 == g2:
        return True
    p1, p2 = glob_prefix(g1), glob_prefix(g2)
    if not p1 or not p2:
        return True
    if g1.endswith("/**") and (p2 == p1 or p2.startswith(p1 + "/")):
        return True
    if g2.endswith("/**") and (p1 == p2 or p1.startswith(p2 + "/")):
        return True
    return False

for rfile in role_files:
    expected_name = os.path.splitext(os.path.basename(rfile))[0]
    text = open(rfile, encoding="utf-8").read()
    for k in required_keys:
        if not re.search(rf"^{re.escape(k)}", text, re.M):
            errors.append(f"{rfile}: missing required key '{k}'")
    for leak in leaked_tokens:
        if leak in text:
            errors.append(f"{rfile}: contains leaked project-specific path '{leak}'")
    nm = re.search(r"^name:\s*(\S+)", text, re.M)
    if not nm or nm.group(1) != expected_name:
        errors.append(f"{rfile}: name field does not match filename '{expected_name}'")
    st = re.search(r"^subagent_type:\s*(\S+)", text, re.M)
    if not st or st.group(1) not in ("self", "research"):
        errors.append(f"{rfile}: subagent_type must be 'self' or 'research'")
    mt = re.search(r"^model_tier:\s*(\S+)", text, re.M)
    if not mt or mt.group(1) not in ("flash_lite", "flash", "pro"):
        errors.append(f"{rfile}: model_tier must be 'flash_lite', 'flash', or 'pro'")
    wm = re.search(r"^workspace_mode:\s*(\S+)", text, re.M)
    if not wm or wm.group(1) not in ("inherit", "share"):
        errors.append(f"{rfile}: workspace_mode must be 'inherit' or 'share'")
    if '# <kobean-handoff v="2">' not in text or "input_hash" not in text:
        errors.append(f"{rfile}: output must declare 8-field # <kobean-handoff v=\"2\"> packet with input_hash")
    if st and st.group(1) == "research":
        if "writes: []" not in text:
            errors.append(f"{rfile}: read-only 'research' role must have 'writes: []'")

    esc = re.search(r"^escalates_to:\s*(\S+)", text, re.M)
    if esc:
        target = esc.group(1).strip("\"'")
        if target != "user" and target not in valid_role_names:
            errors.append(f"{rfile}: invalid escalates_to target '{target}'")
        if target == expected_name:
            errors.append(f"{rfile}: self-escalation cycle '{target}'")

    mr = re.search(r"^max_retries:\s*(\d+)", text, re.M)
    if mr:
        val = int(mr.group(1))
        if val < 1 or val > 5:
            errors.append(f"{rfile}: max_retries must be 1..5, got {val}")

    ms = re.search(r"^memory_scopes:\s*\[([^\]]+)\]", text, re.M)
    if ms:
        scopes = [s.strip().strip("\"'") for s in ms.group(1).split(",") if s.strip()]
        bad = [s for s in scopes if s not in valid_memory_scopes]
        if not scopes or bad:
            errors.append(f"{rfile}: invalid memory_scopes {bad}")

    # Parse writes list for parallel build roles to ensure non-overlapping write paths
    if expected_name in parallel_build_roles:
        m_writes = re.search(r"^writes:\n((?:  - .*\n)+)", text, re.M)
        globs = []
        if m_writes:
            for line in m_writes.group(1).strip().splitlines():
                globs.append(line.split("-", 1)[1].strip().strip('"').strip("'"))
        build_writes[expected_name] = globs

    # Check referenced files exist
    m_refs = re.search(r"^references:\n((?:  - .*\n)+)", text, re.M)
    if m_refs:
        for line in m_refs.group(1).strip().splitlines():
            ref_rel = line.split("-", 1)[1].strip().strip('"').strip("'")
            ref_path = os.path.join("references", ref_rel)
            if not os.path.isfile(ref_path):
                errors.append(f"{rfile}: missing referenced file '{ref_path}'")
            else:
                referenced_files.add(os.path.normpath(ref_path))

# Check zero orphan reference markdown files
for root, _, files in os.walk("references"):
    for f in files:
        if f.endswith(".md"):
            full = os.path.normpath(os.path.join(root, f))
            if full not in referenced_files:
                errors.append(f"Orphan reference not linked by any role: '{full}'")

# Check pairwise real glob overlap among parallel build roles
roles_list = sorted(build_writes.keys())
for i in range(len(roles_list)):
    for j in range(i + 1, len(roles_list)):
        r1, r2 = roles_list[i], roles_list[j]
        for g1 in build_writes[r1]:
            for g2 in build_writes[r2]:
                if globs_overlap(g1, g2):
                    errors.append(f"Write glob collision between parallel build roles {r1} ({g1}) and {r2} ({g2})")

# 4. Validate required v0.3 templates
required_templates = [
    "templates/DESIGN.md",
    "templates/PRODUCT.md",
    "templates/project.yaml",
    "templates/memory.yaml",
    "templates/spec.md",
    "templates/plan.md",
    "templates/atlas-explainer.html",
]
for tpl in required_templates:
    if not os.path.isfile(tpl):
        errors.append(f"Missing required template: {tpl}")

atlas_tpl = os.path.join("templates", "atlas-explainer.html")
if os.path.isfile(atlas_tpl):
    tpl_text = open(atlas_tpl, encoding="utf-8").read()
    if 'id="atlas-manifest"' not in tpl_text:
        errors.append(f"{atlas_tpl}: missing embedded <script id=\"atlas-manifest\" type=\"application/json\"> block")

if errors:
    print("LINT FAILED:")
    for e in errors:
        print(f"  [ERROR] {e}")
    sys.exit(1)

print(f"LINT PASSED: {len(skill_dirs)} entry skills, {len(role_files)} v3 role contracts, 0 real glob collisions, 0 orphan refs, 0 unsafe scripts.")
PY

node --check "${REPO_DIR}/bin/kobean.js"
node "${REPO_DIR}/bin/kobean.js" budget "${REPO_DIR}"
node "${REPO_DIR}/bin/kobean.js" shield "${REPO_DIR}"

