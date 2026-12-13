# Karthik Uppari · AI & systems engineering

[Explore the portfolio](https://karthikuppari.vercel.app/) · [Selected work](https://karthikuppari.vercel.app/#work) · [Machine learning lab](https://karthikuppari.vercel.app/#lab)

The portfolio follows a single WebGL sculpture through five chapters. Scroll, use the left and right arrows, or open the project index to skip the camera motion. Sound starts off. The motion control and system preferences both give access to a static version.

## Run locally

Use Node 22 and run `npm ci`, then `npm run dev`. For a static production preview, run `npx tsc --noEmit`, `npm run build` and `python3 -m http.server 8860 --directory out`.

## Source map

- `app/page.jsx` owns the chapter content, project links and deep links. `app/Console.jsx` contains the direct index, audio controls and research links.
- `app/motion.js` coordinates Lenis, ScrollTrigger, camera anchors and cursor movement. `app/stage/Engine.jsx` advances React Three Fiber from the GSAP clock and handles resolution and post-processing.
- `app/stage/shaders.js` contains the glass and lens GLSL. `app/stage/Gallery.jsx` tips and bends the preview deck.
- `app/projects.js` stores the five case studies. `app/Study.jsx` connects each study to its architecture diagram and measured results. `app/play.js` ranks a small local set of Express notes.
- `public/labs/` contains snapshots of each project's docs directory. Each HTML file adds a base path for hosting beneath the portfolio. The archived Express report is preserved under `public/studies/`.

## Machine learning projects

| Project | Live demo | Source |
| --- | --- | --- |
| 06 TinyGPT | [Sample the 50,176-parameter transformer](https://karthikuppari.vercel.app/labs/tinygpt/) | [PyTorch and browser inference](https://github.com/karthik1122-code/tinygpt) |
| 07 evalkit | [Replay saved predictions and inspect paired intervals](https://karthikuppari.vercel.app/labs/evalkit/) | [Python CLI and data](https://github.com/karthik1122-code/evalkit) |
