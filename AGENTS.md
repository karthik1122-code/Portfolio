# Portfolio workflow
Hard cap of 45 lines forever. Merge and prune before adding.
- Identity: Karthik Uppari, AI and systems engineer, CS (AI/ML) at NIAT, Hyderabad. Email: upparikarthik505@gmail.com. GitHub: karthik1122-code.
- Hero copy never changes: "I build AI products and test them until the numbers hold up."
- The idea: the products run on the page. `app/live/demos.js` loads each engine from `public/engine`, copied unchanged from its own repo. Never fake an answer. If a product needs a server, show a recording and say so.
- Home (`app/page.jsx`, `app/index.css`) is a plain server-rendered page made to be scanned in a minute: headline, AI and systems projects with the hard part and the command that tests them, products with real app screens (`public/thumbs`), bugs, experience, skills, contact. White, one blue for links, nothing moves by itself, no wall of films.
- `/work/<slug>/` opens on the project's field, and the engineering comes first: how it's built, the one number that sums it up with the command that gives it, the real product to use (`demos.js` + `try.css`, sized by `--u`), then the film and the next project. `voices.js` is how each project's type arrives, `numbers.js` is what its number is made of. One per project, never shared.
- "How it's built" is `app/work/figures/<slug>.js`: one figure per project, three scenes, on a GSAP timeline that `build.jsx` drives with the scroll. Never share a figure. Every value in it comes from running that project's own code.
- `public/labs/*` and `public/nanoscope` are copies of the sites in the kvstore, evalkit, tinygpt and nanoscope repos. Change them there, then run `node scripts/sites.mjs`.
- Inside a product show real detail from the engine: the rule, the source, the confidence. Interface text scales with the window and never drops under 14px.
- Films live in `public/films`. Each is its own file in `video/films/<slug>.js` with its own scenes, type and cuts: never share them between films. `OUT=path node video/render.mjs <slug>` renders one, and adding `3.5,9` draws just those seconds. Films run at 60 fps. `node video/pack.mjs <folder>` makes the site's copies, posters and home page cuts; the cut times are `cut` in `app/products.js`. Numbers come from `video/data.json` or a README: never fake a result in a film.
- Colours: each project's field, ink and one accent are the `[data-p]` rules in `app/live/worlds.css`. A field is always near-black or paper, never a bright colour, and the films were recoloured to match. The page itself is only paper `#f1f1ee`, ink `#0d0e14` and night `#0c0c0e`. No orange, no purple or pink gradients.
- Type: Mona Sans for the page, and each project's own typeface for its name. Second half of a headline is grey. Nothing under 14px.
- `app/evidence.js` holds the real test rows the figures and big numbers draw from. Rerun the command named there before changing a row.
- `/broke/` lists real bugs from `app/broke/bugs.js`: only ones written up in a repo. `scripts/share.mjs` redraws the pictures links show when shared. X handle and links live in `app/parts.jsx`.
- Order: AI and systems work first (TinyGPT, nanoscope, kvstore, evalkit, Signoff), then the apps.
- `skills` in `app/products.js`: list a skill only if a repo or the résumé shows it, with the projects that use it. No TypeScript.
- Names: Footnote, Signoff, Comeback and Dogear were DocuMind, AgentGate, RecoverFlow and CogniSpace. The repos carry the new names. Old links redirect in `vercel.json` and `products.js`.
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
