# Portfolio workflow
Hard cap of 45 lines forever. Merge and prune before adding.
- Identity: Karthik Uppari — AI & systems engineer, CS (AI/ML) at NIAT, Hyderabad. Email: upparikarthik505@gmail.com. GitHub: karthik1122-code.
- Non-Negotiable Copy & Projects: "I build AI products and test them until the numbers hold up.", "Inside a request" (T-Works smart street lights + NIAT Hyderabad), Header (KU, Projects, Experience, Skills, Contact). Use system reduced motion with no sound or pause controls, Projects (`01 DocuMind`, `02 AgentGate`, `03 RecoverFlow`, `04 CogniSpace`, `05 SpendLog`), Lab (`Retrieval playground`, `evalkit` +34.6 pts / 52 tests, `TinyGPT` 0.3550 synthetic validation b/b / 12 tests), Systems & research (`kvstore` 3,530 acknowledged writes read back after SIGKILL over 20 rounds / 13 tests, `nanoscope` 76.8% residual variance explained / 16 tests — repos with no deployed surface, so text-forward, never given invented screenshots).
- Editorial palette (both grounds: hero, story and contact on ink, work and labs on paper; `[data-ground]` on `:root` keeps the masthead in step): `#fdfcf8` ground, `#f0efe9` raised surface, `#10100f` text, `#646460` muted mono (5.59:1 on ground), `rgba(0,0,0,.12)` hairline, `#2536f6` Electric Cobalt accent (`#8e99ff` on ink — cobalt is 2.1:1 there), `#3fb950` dot ONLY for "Available for internships". Ask before changing any colour.
- The hero and project strips draw one mark per real test from `app/evidence.js`. Rerun the command named there before changing a row. A failure goes below the line, never out of the data. No curtain, no wave, no italic accent words.
- Treat supplied metrics as historical until reproduced. Label their runs and flag discrepancies before publishing.
- Banned AI Slop: NO purple/indigo/pink gradients, NO soft drop shadows (`shadow-md/lg/xl`), NO generic SaaS 3-column icon cards, NO fake metrics, NO lorem/placeholder text, NO mismatched border radii.
- Free Stack Only: React Bits (`npx shadcn@latest add @react-bits/...`), EvilCharts, Three.js, GSAP ScrollTrigger, Lenis, Lucide (`1.5px` stroke).
- Motion: read `docs/motion-reference.md` before any motion change and use its two eases and three durations. No one-off curves or durations.
- Token Hygiene: Read only target files. Output max 6 lines (changed files, gate results, blockers). Run `scripts/audit.sh && npx tsc --noEmit && npm run build` BEFORE opening Playwright MCP.
- Learned Rules (Max 8 bullets — refine/deduplicate instead of appending endlessly):
  - Use natural page scrolling. Experience, education and skills belong directly in the homepage scroll. Header links are shortcuts.
  - Keep Selected Work full-width and still. Use static diagrams and a title transition. Product previews belong inside studies.
  - Bind every public result to a reproducible source, sample size and limitation. Distinguish replay from live inference.
  - Restore selection, focus and scroll position on close. System reduced motion must expose the same information immediately.
  - Keep one renderer and ticker. Test halfway through transitions in both directions and record active frame times separately from idle.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
