1) Read `AGENTS.md`, `TASKS.md`, and `PROGRESS.md`.
2) Pick ONLY the first unchecked `[ ]` task in `TASKS.md`. Inspect only relevant files and write a 4-line plan before editing.
3) Implement cleanly (use free React Bits / EvilCharts CLI if better than hand-coding).
4) Run deterministic gates FIRST: `./scripts/audit.sh && npx tsc --noEmit && npm run build`. Fix all failures before using Playwright.
5) Open `http://localhost:3000` in Playwright MCP: verify 0 console errors, check `<canvas>` / scroll transforms, and take 1 desktop + 1 mobile screenshot of ONLY the active section (or 5 scroll depths on Task 6).
6) Critique as a ruthless design director: check for inconsistencies and AI slop. Fix top 2 flaws once, re-run gates.
7) Self-Refine Memory (Zero Bloat): Only after all checks pass, mark `[x]` in `TASKS.md`. Update `PROGRESS.md` (keep max 3 entries). If a reusable rule was learned, tighten `AGENTS.md` while keeping it strictly <= 45 lines. Commit only this task to git. Leave failed tasks unchecked.
8) Reply in <= 6 lines. Output `STATUS: COMPLETE` when all tasks are `[x]`, or `STATUS: BLOCKED: <reason>` after 2 failed tries. Otherwise end with STATUS: CONTINUE.
