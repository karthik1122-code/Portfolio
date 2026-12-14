# Cobalt Chrome review · 13 December 2026
Baseline [5103c6a](https://github.com/karthik1122-code/Portfolio/commit/5103c6a). Reviewed localhost:3000 through the in-app Playwright interface at 1440×900 and 390×844 at 0/25/50/75/100%. The final wording and footer contrast adjustments followed those captures. Viewports simulate layouts, not physical device performance.
These are design judgments, not jury scores. A 10 requires discoverable evidence, reversible interactions and tested parity across input modes. Methods below are proposals. Public award entries establish features and credits, not source code or timing.
## Eight techniques and their implementation
1. **Spatial handoff.** [Yehor Herasymenko ’26](https://www.awwwards.com/sites/yehor-herasymenko-26) highlights gallery and contact with Three.js, GSAP and WebGL. Keep one renderer. Project the sculpture’s rim into screen coordinates and align a highlight to the active retrieval node. Drive a Fresnel mask with pow(1−abs(dot(N,V)),3) in view space. Cap RGB offsets at one pixel on the rim only.
2. **Open from the selected object.** [Griflan Labs](https://www.awwwards.com/sites/griflan-labs) separates project opening from project scroll. Both December 2026 SOTDs appear in the [Developer collection](https://www.awwwards.com/websites/developer/). Capture a DOM proxy of the selected plane with Flip.getState, match the drawer image by data-flip-id, then Flip.from after layout. Reverse to the same row on Escape.
3. **Pace by action.** [GSAP Showcase](https://gsap.com/showcase/) pairs a 2025 reel with the 2026 Walkman feature. Use [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) labels for five beats. Map signed velocity to ±1.5° preview skew, decay on the existing ticker and settle on scrub completion. No extra wheel handler. Use Observer only for horizontal deck gestures.
4. **Reserve display motion for hierarchy.** [Russell Numo](https://www.cssdesignawards.com/sites/russell-numo/49728/) combines typography with WebGL. SplitText line masks after fonts.ready with autoSplit and onSplit cleanup. One 360 ms CustomEase reveal, 55 ms stagger. Restrict ScrambleText to a decorative run ID, never a result or accessible name.
5. **Show how to operate the scene.** [Bruno Simon](https://bruno-simon.com/) distinguishes keyboard, touch and gamepad. Make a visible drag handle and keyboard step controls. Keep hit targets fixed, damp only the inner arrow by up to 4 px. Use the existing grain pass once. Disable magnetic displacement on coarse pointers.
6. **Give visitors a real experiment.** [3D Web Lab](https://www.cssdesignawards.com/sites/3d-web-lab/46828/) demonstrates its medium in the portfolio itself. Put one paired evalkit comparison in the lab, with candidate selection, references, a refusal example and a reversible swap. Label saved predictions explicitly.
7. **Attach a role and an outcome to the title.** [Dennis Snellenberg](https://dennissnellenberg.com/) pairs work with disciplines. [Emil Kowalski](https://emilkowal.ski/) describes each project in a line. Bind each row to a real constraint, one architecture choice and one sourced result. Show a named limitation when measurement is unavailable.
8. **Keep a short route.** [Recent](https://recent.design/) separates browsing modes. [Rauno Freiberg](https://rauno.me/) exposes direct project and writing routes with copy feedback. Extend the existing native Index dialog with explicit filters, text search, focus restoration and direct evidence links. Render it independently of WebGL readiness.
## Scores out of 10
| Dimension | Score | Evidence |
|---|---:|---|
| Spatial continuity | 8 | Strong shared material at 0/25%, weaker connection to the work and lab. |
| Scroll pacing | 7 | Legible stops. Long equal intervals and empty crossover frames. |
| Tactile detail | 7 | Damped pointer and deck tilt. Action labels are ambiguous. |
| Interactive proof | 6 | Working retrieval dialog. Two separate lab routes interrupt comparison. |
| Narrative | 7 | Real evidence in drawers, few outcomes in the first scan. |
| Recruiter usability | 7 | Direct Index links and pause. No visible shortcut or search. |
## Ten gaps in priority order
1. 75% · app/Console.jsx · LabLinks routes both model experiments away before the visitor can change one variable. Start with a paired swap.
2. 50% · app/page.jsx · Work rows display category and name but no constraint or result. Add one verified takeaway per selected row.
3. 50% · app/stage/Gallery.jsx and app/Study.jsx · A floating plane becomes a separate modal with no shared origin. Preserve the projected bounds and selection.
4. 25% · app/page.jsx and app/motion.js · The dot passes five labels while the explanation stays unchanged. Bind a concrete query, passage and decision to the same progress.
5. Between stops · app/motion.js · The outgoing fade ends exactly as the next panel starts at zero opacity. Overlap the outgoing caption with the incoming heading and test reverse scroll.
6. 0–100% · app/motion.js · The 10.45-viewport pin gives similar distance to short and long chapters. Give the story more travel than the contact transition.
7. 0% · app/page.jsx and app/Console.jsx · Cmd/Ctrl+K is in a title hint. The dialog has no query input. Expose the shortcut and support keyboard filtering.
8. 50% mobile · app/style.css · Hiding the deck removes preview context. Show the focused result inline without reinstating a second canvas.
9. All chapters · app/motion.js · The generic Exec label applies to ordinary buttons. Use specific verbs for Copy, Pause and Close or omit the cursor label.
10. 50% study · app/Study.jsx · Measured outcomes follow the full viewer. Surface one sourced figure with denominator and caveat above it, retaining the detailed chart.
## Release boundaries
Keep the locked palette, five projects, fixed HUD and native Pause motion path. No new render loop, decorative chart data or blocking loader. Keep the case study readable with WebGL unavailable.
Repeat all ten captures plus halfway reversals. Check keyboard focus, touch, pause and reduced motion. Record p50/p95 frame intervals during active scrolling separately from idle. Report hardware and drops over 33 ms. Do not claim a universal 60 fps.

## Editorial revision
The latest direction removes manual motion and sound controls, the floating preview and its animated background. System reduced motion stays active. The work list borrows the immediate project labels of [Rekhchand Sahu](https://rekhchandsahu.com/) and the index-to-study structure highlighted for [Nice Underground](https://www.awwwards.com/sites/niceunderground).
[Zeitler](https://www.awwwards.com/sites/zeitler-design-1) informed the paper color change and line drawing. [Kocoro](https://www.awwwards.com/sites/kocoro-studio) informed the curtain reveal. [Eydev](https://www.awwwards.com/sites/eydev) informed the large close. [FORMAT](https://format.obys.agency/) informed separate narrow and wide layouts. These are original implementations.

## Continuous homepage
[Rekhchand Sahu](https://rekhchandsahu.com/) informed the upright and italic name and compact index. [FORMAT](https://format.obys.agency/) informed typography-led layout changes. [Zeitler](https://zeitlerdesign.com/) informed the blue-gray background. The [Walkman experience](https://sonywalkman.aiziza.com/), [Butter](https://www.butter.video/) and [New York Philharmonic](https://www.nyphil.org/discover/gustavo) each focus the opening on one subject. Here only the opening uses WebGL. Native scrolling replaces the pinned timeline and all content is readable without the animation.
