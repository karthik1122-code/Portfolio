# Portfolio handoff

Read `AGENTS.md` first. It holds the rules, the colours and the check that must pass before a commit.

- Repo: `karthik1122-code/Portfolio`. `main` deploys to Vercel. Work on a branch and leave the PR to Karthik.
- Next.js static export, React, plain `.jsx` checked by TypeScript, GSAP and Lenis.
- `app/page.jsx` is the home page. `app/parts.jsx` holds the slab and the live product, shared with `app/work/[slug]`.
- `app/live/boot.js` turns the ring and runs all scrolling and motion. `pieces.js` holds the close-ups. `demos.js` runs the products. `dots.js` draws the tests.
- `video` makes the explainer films in `public/films`.
- `public/engine` holds copies of each project's own code. When a project changes its engine, copy the new file here.
- `public/labs`, `public/nanoscope`, `public/studies` and `public/agent-skills` are separate pages that the site links to.
