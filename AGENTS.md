# Portfolio workflow
Hard cap of 45 lines forever. Merge and prune before adding.
- Identity: Karthik Uppari, AI and systems engineer, CS (AI/ML) at NIAT, Hyderabad. Email: upparikarthik505@gmail.com. GitHub: karthik1122-code.
- Hero copy never changes: "I build AI products and test them until the numbers hold up."
- The idea: the products run on the page. `app/live/demos.js` loads each engine from `public/engine`, copied unchanged from its own repo. Never fake an answer. If a product needs a server, show a recording and say so.
- Layout: eight slabs on a 3D ring (`hang` in `app/live/boot.js`). Each is a screen that plays a few seconds of its launch film when it faces you, and its colour pours over the whole page. Phones, small windows and reduced motion get the same screens in a column.
- `/work/<slug>/` opens in the project's colour, and every section fills the window: the film, the real product to use (`demos.js` + `try.css`, sized by `--u`), how it's built, the one number that sums it up, the next project. `voices.js` is how each project's type arrives, `numbers.js` is what its number is made of. One per project, never shared.
- "How it's built" is `app/work/figures/<slug>.js`: one figure per project, three scenes, on a GSAP timeline that `build.jsx` drives with the scroll. Never share a figure. Every value in it comes from running that project's own code.
- `public/labs/*` and `public/nanoscope` are copies of the sites in the kvstore, evalkit, tinygpt and nanoscope repos. Change them there, then run `node scripts/sites.mjs`.
- Inside a product show real detail from the engine: the rule, the source, the confidence. Interface text scales with the window and never drops under 14px.
- Films live in `public/films`. Each is its own file in `video/films/<slug>.js` with its own scenes, type and cuts: never share them between films. `OUT=path node video/render.mjs <slug>` renders one, and adding `3.5,9` draws just those seconds. Films run at 60 fps. `node video/pack.mjs <folder>` makes the site's copies, posters and home page cuts; the cut times are `cut` in `app/products.js`. Numbers come from `video/data.json` or a README: never fake a result in a film.
- Colours: each project's field, ink and highlight are the `[data-p]` rules in `app/live/worlds.css`, taken from its film. The page itself is only paper `#f1f1ee`, ink `#0d0e14` and night `#0c0c0e`. No portfolio accent colour, no orange, no purple or pink gradients outside a project's own colours.
- Type: Mona Sans for the page, and each project's own typeface for its name. Second half of a headline is grey. Nothing under 14px.
- `app/live/dots.js` draws one dot per real test from `app/evidence.js`, in its project's colours. Rerun the command named there before changing a row. A failure stays in the picture.
- `app/live/street.js` draws the Experience street: one smart lamp per entry in `road`, lit as the auto reaches it. T-Works comes first because the headline starts at streetlights; exact months are in the résumé. The last lamp stays off until someone points at "Switch it on".
- `/broke/` lists real bugs from `app/broke/bugs.js`: only ones written up in a repo. `scripts/share.mjs` redraws the pictures links show when shared. X handle and links live in `app/parts.jsx`.
- `skills` in `app/products.js`: list a skill only if a repo or the résumé shows it, with the projects that use it. No TypeScript.
- Names: Footnote, Signoff, Comeback and Dogear were DocuMind, AgentGate, RecoverFlow and CogniSpace. The repos carry the new names. Old links redirect in `vercel.json` and `products.js`.
- `Find` in `parts.jsx` is the bar that stays on screen. `pulls` in `products.js` is the open source row: code I wrote for other projects, never listings of my own. The page asks GitHub for each state. `when` is the first and last commit.
- `app/live/size.js` decides wall or column. It also runs inline in `page.jsx` before the first paint, so a laptop never shows the column first. Keep `size` free of anything outside itself.
- One scroll position and one GSAP ticker drive all motion. Reduced motion shows the same content, still.
- `run` and `see` in `app/studies.js` are the command a visitor can paste and what it prints. Run it from a fresh clone before changing either, or the number above it.
- Every public number needs a source, a sample size and a limit. Say when something is a recording, test mode or sample data.
- Gate before a commit: `bash scripts/audit.sh && npx tsc --noEmit && npm run build`. Push a branch. Karthik opens the PR.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
