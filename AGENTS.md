# Portfolio workflow
Hard cap of 45 lines forever. Merge and prune before adding.
- Identity: Karthik Uppari, AI and systems engineer, CS (AI/ML) at NIAT, Hyderabad. Email: upparikarthik505@gmail.com. GitHub: karthik1122-code.
- Hero copy never changes: "I build AI products and test them until the numbers hold up."
- One look everywhere: `app/index.css` holds the type (Geist, JetBrains Mono for labels), colours for light and dark, dot grid and grain. `theme.jsx` is the light and dark button. No orange, no purple or pink gradients, nothing under 14px, nothing moves by itself.
- Home (`app/page.jsx`) is made to be scanned in a minute: headline, AI and systems projects, open source, products, bugs, experience, skills, contact.
- `/work/<slug>/` is the same design: the point in one line, the picture, how it's built, what it showed beside how it works and the command that checks it, what broke, next project. Text in `app/studies.js`, diagrams and measurements in `app/proof.js`.
- `public/thumbs/<slug>.webp` is each project's picture. The engineering ones are drawn from that project's own data and the products are the real app over a public-domain painting. Never use a drawing that isn't data or the app.
- Open source rows in `app/proof.js` show a pull request's real state. Check them before changing one.
- `public/labs/*` and `public/nanoscope` are copies of the sites in the kvstore, evalkit, tinygpt and nanoscope repos. Change them there, then run `node scripts/sites.mjs`.
- `/broke/` lists real bugs from `app/broke/bugs.js`: only ones written up in a repo. `node scripts/share.mjs` redraws the pictures links show when shared and the tab icons. X handle and links live in `app/parts.jsx`.
- Order: AI and systems work first (TinyGPT, nanoscope, kvstore, evalkit, Signoff), then the apps.
- `skills` in `app/products.js`: list a skill only if a repo or the résumé shows it, with the projects that use it. No TypeScript.
- Names: Footnote, Signoff, Comeback and Dogear were DocuMind, AgentGate, RecoverFlow and CogniSpace. The repos carry the new names. Old links redirect in `vercel.json` and `products.js`.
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
