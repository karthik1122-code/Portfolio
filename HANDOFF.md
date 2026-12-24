# Portfolio handoff

Read `AGENTS.md` first. It holds the rules, the colours and the check that must pass before a commit.

- Repo: `karthik1122-code/Portfolio`. `main` deploys to Vercel. Work on a branch and leave the PR to Karthik.
- Next.js static export, React, plain `.jsx` checked by TypeScript, GSAP and Lenis.
- `app/page.jsx` is the home page. `app/parts.jsx` holds the slab and the live product, shared with `app/work/[slug]`.
- `app/live/boot.js` turns the ring, plays its screens and runs all scrolling and motion. `worlds.css` holds each project's colours. `demos.js` runs the products. `dots.js` draws the tests and `street.js` draws the Experience street.
- `video` makes the launch films in `public/films`. One file per film in `video/films`; `kit.js` holds small shared tools only. `sound.py` makes the sound, `pack.mjs` makes the files the site serves.
- `public/engine` holds copies of each project's own code. When a project changes its engine, copy the new file here.
- `public/labs` and `public/nanoscope` hold the project sites, copied from their repos by `scripts/sites.mjs`. `public/studies` and `public/agent-skills` are separate pages.
