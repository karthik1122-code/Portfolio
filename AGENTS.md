# Portfolio workflow
Hard cap of 45 lines forever. Merge and prune before adding.
- Identity: Karthik Uppari, AI and systems engineer, CS (AI/ML) at NIAT, Hyderabad. Email: upparikarthik505@gmail.com. GitHub: karthik1122-code.
- Hero copy never changes: "I build AI products and test them until the numbers hold up."
- The idea: the products run on the page. `app/live/demos.js` loads each engine from `public/engine`, copied unchanged from its own repo. Never fake an answer. If a product needs a server, show a recording and say so.
- Layout: one dark room. The projects hang on the inside of a curved wall (`hang` in `app/live/boot.js`), as real pages placed with CSS 3D, so every screen is live. The screen facing you can be used; the others are inert. Phones, small windows and reduced motion get the same products in a column.
- Big type belongs to the page. Inside a product use normal interface sizes (14 to 26px) and real detail from the engine: the rule, the source, the confidence. No giant words, no tilted stamps, no red on blue.
- `app/live/film.js` plays each product as a short live film: a drawn cursor works the real product, a camera zooms, one caption at a time. It must never fake a result, and it must hand over as soon as the visitor moves onto it.
- Every screen on the wall wears its own project's colours, typeface and frame, copied from that project's site (the skins in `app/home.css`). Never restyle a project to match the portfolio.
- Portfolio colours: room `#07080c`, white text `#f3f4fa`, cobalt `#1e2bd6`, lavender `#d9deff`. Red, amber and green only mean blocked, on hold and allowed. No purple or pink gradients. No decorative pictures: the work is the picture.
- Type: Mona Sans everywhere, weight 500 for headlines, tracking no tighter than -.034em, big jumps in size. Second half of a headline is grey. Nothing under 14px.
- `app/live/dots.js` draws one dot per real test from `app/evidence.js`. Rerun the command named there before changing a row. A failure stays in the picture.
- Names: Footnote (repo documind), Signoff (repo agentgate), Comeback (repo recoverflow). Old links redirect in `vercel.json` and `products.js`.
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
