# Portfolio workflow
Hard cap of 45 lines forever. Merge and prune before adding.
- Identity: Karthik Uppari, AI and systems engineer, CS (AI/ML) at NIAT, Hyderabad. Email: upparikarthik505@gmail.com. GitHub: karthik1122-code.
- Hero copy never changes: "I build AI products and test them until the numbers hold up."
- The idea: the products run on the page. `app/live/demos.js` loads each engine from `public/engine`, copied unchanged from its own repo. Never fake an answer. If a product needs a server, show a recording and say so.
- Layout: eight slabs on a 3D ring (`hang` in `app/live/boot.js`). Each holds a close-up of one product (`app/live/pieces.js`) that plays when it faces you, and its colour pours over the whole page. Phones, small windows and reduced motion get the same slabs in a column.
- `/work/<slug>/` opens in the project's colour: the film, then the real product to use, then how it was built and what it can't do.
- Inside a product use normal interface sizes (14 to 26px) and real detail from the engine: the rule, the source, the confidence.
- Films live in `public/films`. `video/scene.js` writes them and `node video/render.mjs <slug>` renders one with `OUT=path` (needs esbuild, playwright and ffmpeg). The cursor works the real product. Never fake a result in a film.
- Colours: each project's field, ink and highlight are the `[data-p]` rules in `app/live/pieces.css`, and match its own site. The page itself is only paper `#f1f1ee`, ink `#0d0e14` and night `#0c0c0e`. No portfolio accent colour, no orange, no purple or pink gradients outside a project's own colours.
- Type: Mona Sans for the page, and each project's own typeface for its name. Second half of a headline is grey. Nothing under 14px.
- `app/live/dots.js` draws one dot per real test from `app/evidence.js`. Rerun the command named there before changing a row. A failure stays in the picture.
- Names: Footnote (repo documind), Signoff (repo agentgate), Comeback (repo recoverflow), Dogear (repo cognispace). Old links redirect in `vercel.json` and `products.js`.
- One scroll position and one GSAP ticker drive all motion. Reduced motion shows the same content, still.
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
