# Start here

## 1. One-time setup (Terminal, ~5 min)

```bash
cd ~/dev/portfolio
mv claude-config .claude           # do this FIRST (see note below)
bash scripts/setup-tooling.sh      # installs the skills + Playwright and 21st MCPs (asks for your 21st.dev key)
```

**Why `claude-config/`?** For safety, Claude can't write into a `.claude` folder on your computer remotely, so these files arrived under `claude-config/` and you move them yourself. They contain:
- `agents/`: the seven teammate definitions (hero-motion, ripple-grid, case-studies, projects-more, contact, visuals, qa-verifier)
- `settings.json`: turns on Claude Code's experimental **agent teams**, pre-approves routine commands (`npm run`, `npm install`, `npx shadcn add`, `npx playwright`, `git status/diff/log/add/commit`, the Playwright MCP), and **blocks** reading `.env` files, `git push --force` and `rm -rf`. Read it before moving it, and edit it if you'd rather approve those commands by hand.

The Day 0 accounts and keys are listed in `PLAN.md` §1. You can start Day 1 morning without them; the parallel build (from Day 1 afternoon) needs the keys.

## 2. Start Claude Code

- **VS Code:** File → Open Folder → `~/dev/portfolio`, open the Claude Code panel, and switch the mode to **Plan**.
- **Terminal:** `cd ~/dev/portfolio && claude`, then press **Shift+Tab** until it shows **plan mode**.

## 3. Paste this plan prompt

```text
We're building my portfolio website. This folder contains the full spec. Read all of it before
doing anything else: CLAUDE.md, PLAN.md, PRODUCT.md, DESIGN.md, CONTENT.md and .claude/agents/*.md.

You are the lead. Stay in plan mode for now and don't write any code yet.

1. Check the environment: the Node version and git status (if this isn't a git repo yet, plan to
   `git init` and make a first commit of the kit). Check which skills are installed in .claude/skills
   (emil-design-eng, impeccable, design-taste-frontend, gsap-*) and whether the playwright and 21st MCP
   servers are connected. List anything missing and how to fix it.
2. Read the version-matched docs for the latest stable Next.js, lenis/react, @gsap/react and the
   Vercel AI SDK. Flag anything in PLAN.md that is out of date or wrong for those versions.
3. Write a concrete Day 1 plan (PLAN.md §6, steps 1–9): the exact commands, the files you'll create,
   the §3 contracts with their TypeScript signatures, and how you'll verify each step (typecheck,
   lint, build, and Playwright MCP screenshots at 375 and 1440 widths). Include the always-on
   preview from PLAN.md §3: the shared dev server right after scaffolding, the /progress page,
   and the progress rule in .claude/agents/*.md.
4. List every decision or input you need from me, especially any TODO(michal) item in CONTENT.md
   that blocks Day 1.
5. Point out risks or contradictions in the spec. Ask me about them; don't resolve them silently.

Rules: facts come only from CONTENT.md, and you stay within the Day 1 scope. Wait for my approval
before executing. Once I approve, execute Day 1 and stop at the /lab design checkpoint (step 7)
so I can choose the hero layout, accent colour and headline.
```

## 4. Watching progress

- **Live site:** http://localhost:3000 (Claude gives you the exact URL right after scaffolding). It updates on every save. To view it beside Claude in VS Code: Cmd+Shift+P → "Simple Browser: Show" → paste the URL.
- **Status board:** http://localhost:3000/progress shows every agent's current task, what's done, what's next and any blockers. It refreshes every 10 s.
- **On your phone:** the Vercel preview link. Claude asks you before each milestone push and shows the newest link on /progress.
- **In Claude Code:** Ctrl+T shows the agent team's task list.

## 5. If Claude Code is already running

Paste this so it picks up the latest plan changes:

```text
The plan files changed. Re-read PLAN.md (especially §3 "Live preview and progress", §6 and §7),
CLAUDE.md ("Live preview") and START-HERE.md before you continue. What changed:
1. The schedule is now 3 days: Day 1 morning foundations + /lab checkpoint → Day 1 afternoon to
   Day 2 agent team → Day 2 evening integration + first polish → Day 3 final polish, harden, launch.
   The Writing section, first post, Figma loop and stretch items move to after launch.
2. The live preview must always be on. Right after scaffolding, start `npm run dev` in the background
   as the single shared server, give me the URL, and keep it running and rendering for the whole
   build. Restart it if it dies; a broken preview is the top-priority fix.
3. Build the /progress status page early on Day 1 (spec in PLAN.md §3). Every workstream, you
   included, keeps its own progress/<name>.json up to date after each task.
4. Update the agent definitions in .claude/agents/ to match. In each file, add progress/<name>.json
   to that agent's owned paths, plus the rule "update it after every task; never leave the shared
   dev server broken; never start a second server". In qa-verifier.md, change "during Days 2–4" to
   "during the parallel build". Show me the diff.
If you've already made a plan, revise it for these changes and show me what changed. Stay in plan
mode until I approve.
```

## 6. After the /lab checkpoint

The plan has three days. The prompts for the agent team (Day 1 afternoon), integration and polish (Day 2 evening) and launch (Day 3) are in `PLAN.md` §7.
