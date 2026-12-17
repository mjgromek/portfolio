#!/usr/bin/env bash
# One-time setup for Claude Code tooling. Run from the repo root:  bash scripts/setup-tooling.sh
# Installs design/animation skills into .claude/skills (project scope, commit them)
# and registers MCP servers. Safe to re-run. Each step reports success or failure and the script continues.

FAILED=()

run() {
  local label="$1"; shift
  echo ""
  echo "→ $label"
  if "$@"; then
    echo "  ✓ $label"
  else
    echo "  ✗ $label (failed; see output above, you can retry this step by hand)"
    FAILED+=("$label")
  fi
}

command -v node >/dev/null 2>&1 || { echo "Node.js 20+ is required."; exit 1; }
command -v claude >/dev/null 2>&1 || { echo "Claude Code CLI is required (https://code.claude.com/docs)."; exit 1; }

# ── Skills (project scope → .claude/skills) ─────────────────────────────────
run "Emil Kowalski design-engineering skills" \
  npx -y skills@latest add emilkowalski/skills --agent claude-code -y

run "Impeccable (design review/polish)" \
  npx -y skills@latest add pbakaus/impeccable --skill impeccable --agent claude-code -y

run "taste-skill (design-taste-frontend)" \
  npx -y skills@latest add Leonxlnx/taste-skill --skill design-taste-frontend --agent claude-code -y

run "Official GSAP skills" \
  npx -y skills@latest add greensock/gsap-skills --agent claude-code -y

# ── MCP servers ──────────────────────────────────────────────────────────────
run "Playwright MCP (project scope → .mcp.json)" \
  claude mcp add --scope project playwright -- npx @playwright/mcp@latest

# Asks for your 21st.dev API key (get one at https://21st.dev/mcp).
run "21st.dev MCP" \
  npx -y @21st-dev/cli@latest init --client claude

echo ""
echo "──────────────────────────────────────────────────────────────────────────"
if [ ${#FAILED[@]} -eq 0 ]; then
  echo "All steps succeeded."
else
  echo "Steps that failed (retry by hand):"
  for f in "${FAILED[@]}"; do echo "  - $f"; done
fi
cat <<'EOF'

Next, inside Claude Code (run `claude` in this folder):
  1. Optional Figma:  /plugin install figma@claude-plugins-official   then  /mcp → figma → Authenticate
  2. /mcp            → confirm playwright and 21st are connected
  3. Ask "list your skills" → confirm emil-design-eng, impeccable, design-taste-frontend, gsap-*
  4. Commit .claude/skills, .claude/agents, .claude/settings.json, .mcp.json
  5. Paste the Day 1 kickoff prompt from PLAN.md §7
EOF
