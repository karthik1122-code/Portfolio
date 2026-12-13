# Karthik Uppari

[Portfolio](https://karthikuppari.vercel.app/) · [Evaluation report](https://karthikuppari.vercel.app/studies/evalkit-report.html)

Next.js static export with a procedural React Three Fiber sculpture, four scroll chapters and a local BM25 search demo. Use Node 22, run `npm ci`, then `npm run dev`. Build with `npm run build` and serve `out/` from the site root.

## Editing the experience

- Edit the copy, contact links and chapter order in `app/page.jsx`.
- In `app/projects.js`, each project and its corresponding details share a numeric index. Add its number to the order in page.jsx. Screenshots use `public/assets/pN.webp`. Use a null walk value to show a still instead of video.
- `app/play.js` contains the local search corpus and ranking function. The evaluation report lives in `public/studies/`.
- `app/motion.js` coordinates Lenis, ScrollTrigger, camera anchors and cursor physics. Left and right arrow keys move between chapters.
- `app/stage/Engine.jsx` sets up the mesh and post-processing. `app/stage/shaders.js` contains the metal and lens shaders. `app/stage/Gallery.jsx` renders the project preview plane. The no-WebGL artwork is `public/fallback.svg`.
- `app/style.css` controls type, colors, layout and reduced motion. The runtime loads fonts locally through Fontsource.

Case studies are directly addressable with fragment links such as [DocuMind](https://karthikuppari.vercel.app/#documind). Use the keyboard to open a project, Escape to close it, and the motion control and contact chapter to pause motion or copy the email address.
