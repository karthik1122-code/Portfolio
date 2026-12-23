# Portfolio workflow
Hard cap of 45 lines forever. Merge and prune before adding.
- Identity: Karthik Uppari, AI and systems engineer, CS (AI/ML) at NIAT, Hyderabad. Email: upparikarthik505@gmail.com. GitHub: karthik1122-code.
- Hero copy never changes: "I build AI products and test them until the numbers hold up."
- The idea: the products run on the page. `app/live/demos.js` loads each engine from `public/engine`, copied unchanged from its own repo. Never fake an answer. If a product needs a server, show a recording and say so.
- Layout: a big project name, a small paragraph, then the product. Four sit in a window on an engraving; four fill the stage with no window. Calm and small, never heavy. Day at the top, night at the end.
- Colours: paper `#f3f4f8`, ink `#0d0e14`, night `#0b0c12`. Cobalt lives in the engravings and as a small accent (`#1e2bd6`), never as a flat full screen. Red, amber and green only mean blocked, on hold and allowed. No purple or pink gradients.
- Type: Mona Sans everywhere, weight 500 for headlines, tracking no tighter than -.032em, and big jumps in size: 17px text beside 84px names. Second half of a headline is grey. Nothing under 14px.
- `app/live/print.js` draws the live engraved Charminar; the cursor is the sun. The three lightings live in `public/charminar.webp`. The still scenes in `public/scenes` come from the same model.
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
