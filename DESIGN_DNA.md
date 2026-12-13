# Karthik Uppari · Design DNA

**Cobalt portfolio · Design and implementation contract**
13 December 2026 · Audited branch `studio/cinema-pass-one` at `8c5ddeb` · Main at `50820ee` · [Integration PR](https://github.com/karthik1122-code/Portfolio/pull/46)

## Six-source implementation brief · controlling revision

The six references below govern the release. Keep the earlier source ledger as background. Use the palette in §2 with #2536F6 as the sole signal color. Blue material shading comes from light intensity. The only green is the internship indicator. The current implementation brief supersedes the initial approval hold and the proposed two-blue material where they differ.

| Reference inspected | Evidence | Decision and test |
|---|---|---|
| [Scrolltide](https://www.scrolltide.co/) · [checks](https://github.com/scrolltide/ai-studio-skill/blob/c8f31ea/skills/scrolltide-ai-studio/checks.md) · [Otis](https://github.com/scrolltide/ai-studio-skill/blob/c8f31ea/skills/scrolltide-ai-studio/library/otis.md) | Check the transition itself as well as the initial frame. Otis weights displacement by a Gaussian and stops offscreen work. | One GSAP tick source for Lenis and R3F, Gaussian pointer response with sigma .527 world units. Inspect all five resting positions, intermediate handoffs, mobile, pause and resume. Cobalt chrome is a custom material designed here. |
| [Recordmee](https://recordmee.com/) | Public categories separate interactive 3D, portfolios, AI products and product designs. Full creator prompts and frame timing were not available. | Original timing sequence: object silhouette first, masked lines 110ms apart, context sentence after the second line, hand control to scroll. The product reel begins only on demand. |
| [Godly Design](https://godly.design/) | Search exposes keyboard navigation, preview and open as distinct actions. The catalog separates hero, CTA and footer. | Apply the requested −.05em to display labels with the optical exceptions in §2. Use a ruled index with Cmd/Ctrl+K, Escape, focused previews and Enter to open. The tracking value is the brief’s specification. |
| [Oversight Supply](https://supply.madebyoversight.com/) | Repeated portfolio hero and scroll-story sections distinguish composition from smaller controls. The public stylesheet uses container sizing. | Use one stage, one heading mask primitive, an ordered chapter registry and reusable evidence and experiment views. Keep gutters independent of the media aspect. |
| [Jiro](https://jiro.build/) | Developer portfolio, Varrow and Kade references are in the catalog. A 1000px perspective occurs in the library stylesheet. | Build the depth projection in §5 independently. The 30px horizontal threshold distinguishes taps from drags. Two recessed edges imply depth. Keyboard selection advances one filtered item. |
| [EvilCharts](https://evilcharts.com/) · [ECharts implementation](https://github.com/legions-developer/evilcharts/blob/4c2dd7c/src/registry/charts/echarts-bar-chart.tsx) | The bar implementation separates a 500ms cubic-out entry with per-item delay from immediate updates. | Load the SVG chart only for evidence-bearing drawers. Retain a textual control for every bar. Enter once, show selection immediately, and remove stagger in quiet mode. Do not synthesize measurements. |

Record one test run per pass. For the review use chapter stops at 0, 23.9, 47.8, 71.8 and 100 percent. Inspect 12, 36, 60 and 84 percent for accidental blank frames. Label unmeasured device tests clearly. Historical notes below refer to the pre-release branch.

## 1. The guiding interaction

**Follow one request from input to evidence.** A cobalt wire traces the shape of a glass sculpture. Scroll into a fold and the wire resolves into three steps of a request. Select a project and that same line becomes a path through its architecture. In the lab, select a prediction and the line becomes the marker for a measured effect. The last frame resolves into the rule beneath the email address.

The same identity must work on two paths. **Spatial** is the scroll experience. **Index** is a direct, keyboard-operable directory with seven numbered entries, the playground, résumé and email. Both use the same content, selected project and URLs. An engineer looking for source code should need no more than two activations from the opening frame.

### Composition and copy contract

| Stop | Frame and text | Interaction and exit |
|---|---|---|
| 00 · Initialization | KU, a tabular 000–100% readout and a single cobalt rule. | Resolve milestones from actual asset readiness. Keep the directory and contact reachable without waiting for WebGL. |
| 01 · The Signal | Left columns 1–6. “Karthik Uppari” on two masked lines. “AI & systems engineer” and “I build retrieval systems and test how AI agents behave.” Right columns 7–12 hold the single object. | A pointer impulse catches the rim. The lower-left control advances to the first decision. The name and copy stay clear of bright pixels. |
| 02 · Inside a request | Glass enlarges and moves left. Right columns 7–12 carry “Inside a request” and “I trace an answer back to its source. I measure what retrieval missed. Before an agent acts, I check what it can change.” | Retrieve → Evaluate → Authorize. Reveal one clause per step. Retain “At T-Works, I wired sensors to a model for smart street lights. Today I study AI and machine learning at NIAT and build software around the same question. What happens when the input is messy?” |
| 03 · Selected work | Five ruled rows on the left. One product plane and two receding edges on the right. Fixed row numbers survive filters. | All, AI and Systems filters. Hover or focus selects the cover. Click or Enter opens the same study. Left and right controls cycle the filtered deck. |
| 04 · Laboratory | “I build AI products and test them until the numbers hold up.” The retrieval playground is the first action. TinyGPT and evalkit follow in that order. | One-step access to each experiment, repository and the original evaluation report. Run models only on their own routes. |
| 05 · The Terminal | “Let’s talk.” “CS (AI/ML) student at NIAT, Hyderabad. Open to internships.” Email is the dominant action. | Copy email, GitHub, LinkedIn, Résumé and Back to top. Local time includes seconds and IST. Reserve the single green dot for the internship status. |

Keep the original five case studies and all existing deep links. Titles, evidence and links belong to one project registry. The interface may filter that registry without changing identity or order.

| ID | Project | Key question | Link and source of truth |
|---|---|---|---|
| 01 | DocuMind · Retrieval & evaluation | How often is the answer among the first five passages? | `#documind` · projects[2] |
| 02 | AgentGate · Agent security | Which tool calls are denied, held or approved? | `#agentgate` · projects[3] |
| 03 | RecoverFlow · Payments & policy | Which decisions can be made without moving money? | `#recoverflow` · projects[1] |
| 04 | CogniSpace · AI workspace | What happens between a suggestion, review and confirmed save? | `#cognispace` · projects[0] |
| 05 | SpendLog · Full-stack | How does a request reach an authorized account and storage? | `#spendlog` · projects[4] |
| 06 | [TinyGPT](https://github.com/karthik1122-code/tinygpt) | Which token will the browser predict next? | `/labs/tinygpt/` · docs/model.json |
| 07 | [evalkit](https://github.com/karthik1122-code/evalkit) | How much did retrieval change answers on the same questions? | `/labs/evalkit/` · docs/express.json |

Route aliases: `#origin`, `#method`, `#work`, `#lab`, `#contact` jump to stops 1–5. `#ml` and `#play` preserve the playground. `#tinygpt` and `#evalkit` resolve to the app directories. Keep `/stage.html`, `/studies/evalkit-report.html` and `/assets/Karthik_Uppari_Resume.pdf`. Use [GitHub](https://github.com/karthik1122-code), [LinkedIn](https://linkedin.com/in/karthik-uppari-4005a7373) and [upparikarthik505@gmail.com](mailto:upparikarthik505@gmail.com).

### Evidence that may be published

- **TinyGPT.** The current 50,176-parameter checkpoint has a 512-entry byte-BPE vocabulary and 32-token context. It scores **0.3550 bits/byte** on 400 held-out synthetic weather lines. All **12 tests** passed, including JavaScript/PyTorch agreement. The profile's **2.199** belongs in a separate historical note only if its original checkpoint and corpus can be identified. Do not draw a comparison between corpora.
- **evalkit.** The 36-question archive contains 26 answerable questions. FLAN-T5 base with BM25 matched 10/26, closed book matched 1/26. Difference **+34.6 percentage points**. The paired 95% interval is +15.4 to +53.8 using 5,000 resamples, seed 13. **52 tests** passed in this checkout. The requested 62 is unverified. Label the interface “Replay of saved predictions.” No live model calls occur here.
- Expose the denominator and the limit of each study beside its plot. Keep counts as counts. Introduce latency or throughput only alongside a reproducible run with units, hardware, sample size and workload.

## 2. Visual system

The latest brief controls the palette. Apply it to both routes, both labs, the fallback illustration, all shader uniforms, focus states and social preview. Preserve real project imagery in its original colors. Use local Anton for headlines, Archivo Variable for prose and JetBrains Mono Variable for instruments. Avoid stock type swaps in the middle of a reveal.

```css
:root {
  --void: #050507;
  --base: #0D1117;
  --surface: #161B22;
  --bone: #F4F3EE;
  --white: #FFFFFF;
  --muted: #8B949E;
  --signal: #2536F6;
  --signal-deep: #1E2BD6;
  --online: #3FB950;
  --line: 1px solid rgba(244, 243, 238, .08);
  --edge: clamp(20px, 5.55vw, 112px);
  --gutter: clamp(12px, 1.4vw, 28px);
  --hero: clamp(5rem, min(17.2vw, 23.3svh), 23rem);
  --chapter: clamp(2.5rem, min(6.4vw, 10svh), 9rem);
  --statement: clamp(1.5rem, min(2.65vw, 5.1svh), 4rem);
  --prose: clamp(1rem, 1.14vw, 1.25rem);
  --instrument: clamp(.625rem, .76vw, .75rem);
  --enter: cubic-bezier(.22, 1, .36, 1);
  --exit: cubic-bezier(.4, 0, 1, 1);
  --settle: cubic-bezier(.2, .8, .2, 1);
}
.frame {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  column-gap: var(--gutter);
  padding-inline: var(--edge);
}
.display {
  font: 400 var(--hero)/.88 Anton, sans-serif;
  letter-spacing: -.05em;
  text-transform: uppercase;
  font-kerning: normal;
}
.mask { display: block; overflow: clip; padding-block: .08em; margin-block: -.06em; }
.mask > b { display: block; font-weight: inherit; }
.meter { font: 500 var(--instrument)/1.4 "JetBrains Mono Variable", monospace;
  letter-spacing: .07em; font-variant-numeric: tabular-nums; }
:focus-visible { outline: 2px solid var(--white); outline-offset: 4px; }
@media (max-width: 759px) {
  :root {
    --hero: clamp(4rem, min(28vw, 15svh), 9rem);
    --chapter: clamp(2rem, min(11.8vw, 9svh), 5rem);
  }
  .frame { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
```

At 1440×900 the horizontal inset is 79.92px, the gutter 20.16px and the display size 209.7px. At 390×844 the size is 109.2px with a 21.65px inset. Give the name an optical exception of −.028em when Anton's KA, RT or PP pairs touch. Inspect the final K, apostrophe and Q descender at each width. Set the period as a cobalt square sized .16em. Retain the accessible heading as one string.

Use a 1px rule between records, no shadow and zero panel radius. Parenthetical labels use actual spaces, e.g. `( HYDERABAD, IN )`. Avoid repeating the chapter title on both the object and the progress rail. Use 24×24 SVG viewboxes with 1.5px strokes and 44px hit areas.

**Contrast budget.** Computed WCAG ratios against void / base / surface are 18.33 / 17.03 / 15.57 for bone, 6.62 / 6.15 / 5.62 for muted and only 2.85 / 2.65 / 2.42 for cobalt. Use white labels on cobalt (7.15). Pair active lines with a white marker, selected text and an ARIA state. Avoid cobalt-only text, focus rings or chart encoding on black. The hairline is decorative. Use muted ink for required boundaries. No green except a confirmed status dot. No red, amber or violet accents.

## 3. Motion contract

### One clock, one coordinate system

`app/motion.js` owns Lenis and the pin. `app/stage/Engine.jsx` owns the renderer. Register a single GSAP ticker coordinator. Lenis takes milliseconds. R3F manual advancement takes seconds. Keep render callbacks after scroll input and GSAP updates. Run imperative updates on refs. React receives chapter changes only at boundaries.

```js
const lenis = new Lenis({ autoRaf: false, duration: 1.04, allowNestedScroll: true })
lenis.on("scroll", ScrollTrigger.update)
const onTick = seconds => {
  if (document.hidden) return
  lenis.raf(seconds * 1000)
  if (!paused.current) advance(seconds)
}
gsap.ticker.add(onTick)
// Canvas frameloop="never". On disposal remove onTick, revert the
// scoped GSAP context, destroy Lenis and dispose all GPU resources.
```

Use a single ScrollTrigger on `.world`, start `top top`, end `() => "+=" + innerHeight * 5.6`, `pin:true`, `scrub:.42`, `invalidateOnRefresh:true`. The full sequence is 4.18 timeline units. For chapter index i = 1…4, begin the orbit at i−.88, for .76 units with power2.inOut. Outgoing panel fades from i−.69 to i−.50 with −6% Y. Incoming panel from i−.50 to i−.31 with +5% Y to zero. Start masked type at i−.50 with .26 units, .045 line stagger and power3.out. Handoff pointer events and inert state at i−.50. Hold the last frame .18 units. Prevent resting on a blank frame by keeping a visible scene and snapping only the dead zone within ±.035 of a boundary after scroll idle.

| Stop | Orbit radians | Distance | Frustum offset / width | Subject |
|---|---:|---:|---:|---|
| Signal | 0 | 5.30 | −.180 | Whole swept glass form |
| Architecture | 1.68 | 2.72 | +.360 | Macro surface on left |
| Artifacts | 3.90 | 6.70 | −.260 | Sculpture fades behind deck |
| Lab | 5.30 | 5.65 | +.286 | Shape returns to left |
| Terminal | 7.50 | 4.30 | 0 | Quiet central silhouette |

Camera FOV 43°, near .1, far 30. Position `(sin(a)*d, .55*sin(1.6*a), cos(a)*d)`, look at the origin, use setViewOffset for asymmetric framing. On narrow screens set d=5.6 and offset=0. Scale the mesh by `.93*min(1,width/height)`. Outside the hook, cap narrow-screen scene opacity at .16. Let text grow into native scroll on short screens and at 200% zoom.

### Event timings and physical responses

| Interaction | Specification |
|---|---|
| Loader | Resolve progress from boot 20, fonts 25 and first paint 55. Animate for up to 550ms per change. Slide mask −101% in 720ms with power4.inOut. Start heading 240ms into exit. First-render error immediately switches to fallback. Seven-second watchdog is a fallback deadline. |
| Name | Each line starts at 114% Y. 1.05s power4.out with 110ms stagger. Do not split screen-reader text. |
| Manifesto | Three rules draw at .68, .78 and .88 units. SplitText words reveal from .24 to 1 opacity in .07 units with .012 stagger. Revert the split on teardown. |
| Index | Enter from −44px over .17 units with .034 stagger. Filter exit 120ms using exit, settle moves 260ms using enter. Preserve focus and original record numbers. |
| Drawer | Right-edge translateX from 100% in 480ms cubic-bezier(.21,.85,.24,1). Reveal media in 400ms cubic-bezier(.2,.8,.3,1). Return focus to opener. |
| Cursor | Mass 1, stiffness 650, damping 38, damping ratio .745. Integrate velocity first in substeps ≤1/120s, cap elapsed dt at .032s. Capture 32% of the offset to a control center only if width <230px. Only translate the decorative ring. |
| Contact | Draw a 1px baseline in 360ms using settle. Move arrow ≤4px on focus/hover. Copy feedback persists 2.2s in a polite live region. Never move the actual pointer target. |

For each cursor axis, `v += (650*(target-x) - 38*v)*dt`, then `x += v*dt`. Use angle atan2(vy,vx) and stretch `1+min(.75,.00022*speed)`. A 22px ring expands to 1.35× over a control. Carry VIEW, DRAG or EXEC as decorative text. Preserve the native pointer and disable the ring on touch, dialogs and reduced motion.

**Pause regression to fix first.** At the terminal, Pause can return to Signal because reverting the timeline changes the saved chapter. Snapshot the current chapter in the user event before cleanup, ignore callbacks from disposed timelines, restore the matching logical stop after refresh and keep the same focused control. For static mode, use native sticky scrolling with i×1.4 viewport heights between stops or a normal-flow index when content overflows. Hide inactive panels from keyboard focus. Stop time, grain, camera, CSS transitions and smooth scroll. Keep filters, drawers, lab links, copy and keyboard jumps functional. Restore the active stop after orientation changes. Do not auto-enable sound.

### Sound envelope

One opt-in AudioContext, created by a gesture. Triangle oscillator → low-pass biquad → gain → destination. Pointer entry sweeps 640→380 Hz, activation 1140→190 Hz, each over 45ms. Filter 720 or 1600 Hz, Q=2. Gain .0001→.018 or .049 in 3ms, exponential release to .0001 by 72ms, stop at 80ms. Suppress repeats within 45ms and movement between children of the same trigger. Suspend on mute, dispose on unmount. No audio is required for understanding.

## 4. WebGL recipes

**Geometry.** Reuse the parametric mesh in `app/stage/shaders.js`. Sample 288×108 cells on desktop or 168×72 on phones. Let a=(cos u,sin u), b=(cos v,sin v) for u,v in [0,2π]. Build the frame from a divided by its fourth norm, bevel from b divided by its fifth norm. Frame radii (.73,1.14), bevel (.455,.285), twist 2u+.35sin(2u+t)+.28sin(t). Both seams must agree in position and tangent. Morph to the existing swept knot with smoothstep(.08,.95,depth). Recompute normals from displaced samples at UV deltas (.00025,0) and (0,.00025). Guard degenerate tangents.

**Material inputs.** Convert hex values to linear RGB with Three.Color before uploading. Use `uCobalt = #2536F6` for the narrow rim, `uDeep = #1E2BD6` for reflected fill, `uBone = #F4F3EE` for broad strip lights. FogExp2 uses #050507 and density .052. A fallback shaded still uses the same colors. Discard the earlier warm material and any blue-to-purple background ramp.

```glsl
// Portfolio fragment recipe. Inputs are linear colors and view-space vectors.
vec3 V = normalize(-eyePosition);
vec3 N = normalize(surfaceNormal);
if (dot(N,V) < 0.) N = -N;
float f = clamp(dot(N,V),0.,1.);
float F = .045 + .955*pow(1.-f,5.);
float path = 2.*1.46*(390.+62.*fold)*sqrt(1.-(1.-f*f)/(1.46*1.46));
float coat = .5+.5*cos(6.2831853*path/460.);
vec3 R = reflect(-V,N), T = refract(-V,N,1./1.46);
vec3 c = mix(.16*studio(T),studio(R),.68+.32*F);
c += F*mix(uDeep,uCobalt,coat)*(.34+.6*coat);
c += .095*uBone*pow(max(0.,dot(N,normalize(rimA))),8.);
vec2 cell = weave*vec2(64.,24.);
vec2 g = abs(fract(cell-.5)-.5)/max(fwidth(cell),vec2(.0001));
float wire = 1.-smoothstep(.12,1.1,min(g.x,g.y));
float glass = smoothstep(-.42,.24,.94*clockTime-1.72-.58*eyePosition.y+.21*fold+1.2*depth);
c = mix(uCobalt*(.018+1.6*wire)+.25*uBone*F,c,glass);
c = mix(c,fogTint,1.-exp(-.052*.052*dot(eyePosition,eyePosition)));
```

Keep `studio` as the reflection function already in the fragment program. Tint the coat by intensity inside the two cobalt anchors, so spectral oscillations cannot introduce pink. Add `.0065*simplex4(vec4(p*4.85,.19*clockTime+.43*depth))` to the existing broad displacement. For pointer influence use `exp(-1.8*dot(delta,delta))` and a spring with angular frequency 14 s⁻¹. Smooth impulse with `1-exp(-6*dt)` and decay with `exp(-4*dt)`. Upload live values to `mesh.current.material.uniforms`, since the renderer can copy the original uniform containers.

**Post chain.** Linear HDR RenderPass → UnrealBloomPass(strength .22, radius .36, threshold 1.08) → OutputPass (ACES Filmic, sRGB) → display-space lens and grain. Tone map exactly once. Keep the HTML outside the canvas. Cap product RGB at .68 linear before bloom. This is luminance selection. If future screenshots contain HDR, isolate the emissive layer. Without float render targets use direct tone-mapped rendering. If WebGL fails, show the fallback SVG and working HTML.

```glsl
// pixels is the drawing-buffer size after every DPR or resize change.
vec2 r = coords-.5;
float r2 = dot(r,r);
vec2 d = r*(.32+3.*r2+abs(uVelocity)*(1.6+7.*r2))/pixels;
vec3 rgb = vec3(texture2D(tDiffuse,coords+d).r,
                texture2D(tDiffuse,coords).g,
                texture2D(tDiffuse,coords-d).b);
vec2 px = floor(gl_FragCoord.xy)+vec2(17.,53.)*uFrame;
float g = fract(52.9829189*fract(dot(px,vec2(.06711056,.00583715))))-.5;
gl_FragColor = vec4(clamp(rgb+.02*g,0.,1.),1.);
```

Normalize scroll with `target=clamp(deltaY/max(1,height*dt*2.4),-1,1)`. Approach target by `1-exp(-11*dt)`. Set uVelocity to zero on pause and reset previous Y on resume. Frame is floor(seconds×24) mod 256. Grain is ±1%, or 2% peak-to-peak. Check flat blacks for clipping. Clamp UV at the image edges.

## 5. Component blueprints

- **Stage and HUD.** One fixed, decorative Canvas. Sibling main contains five labeled chapter regions. Outer controls are a KU home button, X/Y pointer coordinates padded to four digits, Spatial / Index, Sound off, Pause motion, chapter rail and IST time. Hide coordinates before they collide with controls. Keep timestamps out of live regions. Use 10px minimum labels and 44px hit areas. Reticle is a fixed pointer-events:none layer below modal content.
- **Artifact matrix.** A labeled group of three pressed-state filter buttons, then an ordered list of buttons with stable IDs. AI includes 01, 02, 04. Systems includes 02, 03, 05. Keep focus on the selected filter. Use one filtered-ID array to derive the list, next/previous actions and textures. Empty states require an explicit reset action. Clear stale drag state after pointercancel.
- **Tipping deck.** Three tessellated 48×24 planes, one active and two recessed. Keep the control bar in the DOM. Texture changes begin with bend=.86, tilt=−.4 and reveal=.38. Interpolate by 1−exp(−12dt). Target tilt=.05+clamp(.055×pointerX,−.12,.12). Let b be clamped pointer intensity plus .22×absolute scroll velocity. Vertex Y gains .035b sin(5u+4t), X gains .018b sin(6v+3t). For p in [−.5,.5]² use w=1+tilt×p.x+.1×p.y×(1−reveal). Set clip XY to p×(.77,.481×aspect)×(1−.046×layer)+(anchor+layer×(.018,.055))×w. Use w as clip W. This supplies perspective division. Fragment U gains .016b sin(7v+3t), then red/blue sample at U±.009b. Clamp aspect to 1.95. Attenuate rear layers by exp(−.92×layer). Capture horizontal drags beyond 30 CSS pixels, preserve vertical scrolling. Tap opens a study. Below 760px or in reduced motion, prioritize a still and list. Avoid downloading unused planes.
- **Study drawer.** Native dialog → sticky title and Close → article → summary and source/demo actions → tablist [Product UI, System Architecture X-Ray] → tabpanel → chart → engineering decisions → implementation notes. Right-aligned width min(100%, clamp(730px,65vw,1080px)). Use a poster and explicit play, preload none, stop video on tab switch. Render architecture as an ordered node list with a 1px connecting path and 1.5px icons. Arrow keys and Home/End move tabs. Escape closes the dialog. Restore the triggering row, selected filter and scroll position. Route modals through the same state reducer as clicks.
- **Evidence.** Render bars on a shared zero baseline per metric. Width = clamp(value/max,0,1)×100%. Active bar uses #2536F6 with a white end marker, numeric readout and pressed state. The adjacent polite region explains the selected measurement. Counts use expandable notes. For evalkit, show a signed zero line, paired bootstrap interval and candidate/baseline controls. Swapping runs reverses the point estimate and interval endpoints within sampling tolerance. For TinyGPT, keep probabilities distinct from attention weights and link the training record.
- **Closing grid.** One masked heading, selectable mailto address and copy button. Four equal ruled columns on desktop, two by two on narrow screens. GitHub, LinkedIn, Résumé and Back to top. Time uses Asia/Kolkata. If clipboard access fails, select or expose the email and leave a usable mailto link. Phone, keyboard and pointer users share the same destinations.

## 6. Source ledger

The brief names **37 entries** counting the three Oversight pages separately. Rows 38–41 are supplemental primary references. Inspected public pages, search results, HTML and linked stylesheets on 13 December 2026. **Observed** records examples present in public material. Shared CSS may include utility classes, so a value alone does not establish which animation uses it. **Application** is the decision for this repo. Physics and shader constants above are audited local values or proposed tuning. No third-party premium implementation is claimed or required.

| # | Reference | Observed or verification limit | Application |
|---|---|---|---|
| 01 | [Scrolltide](https://scrolltide.co/) | Inline cubic-bezier(.22,1,.36,1), stylesheet perspective 1400px. | Long deceleration on unpinned entrances. Derive deck perspective from clip W. |
| 02 | [Scroll Shaders](https://scrollshaders.com/shaders) | Looping shader previews grouped by effect family. CSS clamp(15px,1.4vw,17px). | Isolate continuous time from scroll depth. Cap prose scaling. |
| 03 | [60fps](https://60fps.design/) | Filters separate examples including carousel and icon tilt. | Evaluate start, reversal and settle as different motion states. |
| 04 | [Recordmee](https://recordmee.com/) | Design recordings and CSS clamp(22px,2.7vw,42px). | Keep recorded walkthroughs at a fixed ratio with independently scaled captions. |
| 05 | [MotionSites](https://motionsites.ai/) | Backgrounds and 3D categories, −.03em tracking and .15s color transition. | Separate stage, controls and text. Keep hover feedback local. |
| 06 | [React Bits](https://reactbits.dev/) | Configurable effects, stylesheet curve (.22,1,.36,1). | Pass explicit motion settings into masked text and cursor components. |
| 07 | [Hover.dev](https://hover.dev/) | Components organized by control type. Transform .5s and clamp(.9rem,1.05vw,1.02rem) present. | Let media settle more slowly than control feedback. |
| 08 | [Slidshift](https://slidshift.com/) | Photo grids and timelines. CSS transform 160ms, curve (.23,1,.32,1). | Fixed media footprint and fast thumbnail feedback. |
| 09 | [Jitter](https://jitter.video/) | Image stretch transition example and curve (.16,1,.3,1). | Deform the texture briefly while keeping the caption fixed. |
| 10 | [Godly](https://godly.website/) | Recent gallery accessible through public HTML. | Use a single dominant visual per stop. Judge hierarchy at thumbnail scale. |
| 11 | [Devault](https://devault.design/) | Bounded viewport clamp(640px,100svh,1000px) and clamp(24px,2.5vw,44px). | Apply fluid boundaries, with native flow for short viewports. |
| 12 | [Inspora](https://inspora.design/) | Curve (.2,.8,.2,1), size clamp(28px,3.2vw,48px). | Settle filters without changing grid width. |
| 13 | Gothic AI-Studio Skill Library | No uniquely identifiable public collection under this name. | Use the supplied brief for the gothic display constraint. No attributed code. |
| 14 | [Free Faces](https://www.freefaces.gallery/) | Face classes separate display, mono and sans. CSS clamp(1rem,4.4vw,4rem). | Assign fonts by role. Test glyph pairs in the actual name. |
| 15 | [Minimal Gallery](https://minimal.gallery/) | Curated website index with platform labels and counts. | Put type metadata on the same row as the project name. |
| 16 | [DjectStudio](https://djectstudio.com/) | Separate templates, components, decks and mockups. | Distinguish a product artifact from its technical explanation. |
| 17 | [GONUOVA](https://gonuova.com/services/website-design) | Public service page found. The specific Creative Lab filter UI could not be confirmed. | Filter behavior is specified from the brief and the local project registry. |
| 18 | [Oversight templates](https://supply.madebyoversight.com/) | CSS perspective 1600px, container-based type clamp(10px,4.4cqw,15px). | Size preview captions against the preview container. |
| 19 | [Oversight components](https://supply.madebyoversight.com/components) | Controls, states, analytics and progress share a catalog. | Use one button/readout anatomy for all study metrics. |
| 20 | [Oversight sections](https://supply.madebyoversight.com/sections) | Multiple scroll story entries. Curve (.2,.8,.2,1). | Keep one pin through three engineering decisions. |
| 21 | [Jiro features](https://jiro.build/components/features) · [library](https://jiro.build/) | Varrow and Kade listings. Library CSS perspective 1000px and opacity 400ms. Exact premium motion code unverified. | Stack three planes and control the front plane with spring-like damping. |
| 22 | [affectUI](https://www.affectui.com/components) | Hover focus and click-to-pause examples. CSS opacity .12s and perspective 1100px. | Explicit state transitions. Sound envelope is defined locally. |
| 23 | [Cult UI](https://cult-ui.com/) | Component and block layers. Size clamp(1.625rem,1rem + 2.4vw,3.25rem). | Keep drawer primitives independent of chapter choreography. |
| 24 | [Neat Icons](https://neaticons.com/) | Animated variants, tracking −.05em and curve (.3,1.35,.5,1). | Reserve overshoot for a small arrow, never body text. |
| 25 | [Hugeicons](https://hugeicons.com/) | Distinct standard, sharp and rounded stroke families. | Use one sharp family and consistent terminal shapes. |
| 26 | [Lucide](https://lucide.dev/) | Configurable stroke width and non-scaling strokes. | Use 1.5px at a 24px viewbox, with separate hit bounds. |
| 27 | [Shipframe](https://getshipframe.com/) | Presentation themes, preview framing and perspective 1600px. | Bound the screenshot independently of device chrome. |
| 28 | [Mobbin](https://mobbin.com/) | Hero slot animation 260ms and inline curve (.16,1,.3,1). | Reserve media dimensions before changing screenshots. |
| 29 | [SaaSpo](https://saaspo.com/) | Searchable landing-page collection. | Let the index expose relevant builds before a long walkthrough. |
| 30 | [Nicelydone](https://nicelydone.club/) | Flow research and hero-screen tilt .25s. | Make the user path inspectable and keep tilt brief. |
| 31 | [Shots](https://shots.so/) | Browser/device framing with perspective 960px and curve (.2,.8,.2,1). | Preserve native screenshot ratio and align the caption edge. |
| 32 | [Shotreel](https://shotreel.app/) | Same media in stacking and orbit layouts with landscape/portrait outputs. | Use one poster source. Change layout with aspect, avoid stretching the recording. |
| 33 | [Bench.dev](https://bench.dev/) | Direct page timed out and no authoritative benchmark UI was identified. | Use the repository's paired data and documented units. No attributed latency numbers. |
| 34 | [EvilCharts](https://evilcharts.com/) | Interactive React charts based on Recharts and Apache ECharts. | Use keyboard-selectable bars and textual evidence without loading both chart libraries. |
| 35 | [CTA.gallery](https://cta.gallery/) | CTA examples, inline color transition .4s and curve (.44,0,.56,1). | One dominant contact action, subordinate closing links. |
| 36 | [Krea](https://www.krea.ai/) | Realtime workspace, curve (.2,0,0,1) in public markup. | Immediate surface feedback. All procedural texture math is local. |
| 37 | [Footer.design](https://footer.design/) | Footer examples by type, −.03em tracking and .1s background color transition. | Ruled closing grid with stable targets and oversized contact line. |
| 38 | [Lenis](https://github.com/darkroomengineering/lenis#gsap-scrolltrigger) | Manual RAF integration and seconds-to-ms conversion. | One GSAP clock owns scroll. |
| 39 | [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) | Pin, scrub and refresh controls. | Measure the viewport on refresh and map stops to normalized scroll. |
| 40 | [Three.js UnrealBloomPass](https://threejs.org/docs/pages/UnrealBloomPass.html) | Bloom uses blurred mip levels with radius, threshold and strength controls. | HDR highlights before output conversion. |
| 41 | [MDN OscillatorNode](https://developer.mozilla.org/en-US/docs/Web/API/OscillatorNode) | Frequency scheduling and oscillator lifecycle. | Short opt-in sounds with bounded gain and disposal. |

## 7. Phase 2 implementation sequence

| Pass | Files to change | Verification specific to the pass |
|---|---|---|
| 1 · Foundation | `app/style.css`, `app/motion.js`, `app/stage/Engine.jsx`, `app/stage/shaders.js`, stage CSS, fallback | Preserve chapter through pause, play, resize and modal return. Verify one render per tick, color conversion, float-target fallback and context loss. |
| 2 · Signal and method | `app/page.jsx`, `app/layout.jsx`, `app/motion.js` | Compare masked headings at 320, 390, 768, 1280 and 1440 widths. Inspect overlap, line endings and the final 25% of scrub. |
| 3 · Artifacts and lab | `app/Console.jsx`, `app/projects.js`, `app/stage/Gallery.jsx`, `public/labs/` | Filter, switch cover, drag, open and return. Verify that a reload of every deep link selects the expected artifact. Generate a token and reverse the evalkit pair. |
| 4 · Studies | `app/Study.jsx`, `app/Study.module.css` | Verify all five diagrams, values, limits, focus return and Escape. Stop hidden video and check keyboard operation of every graphic. |
| 5 · Index and contact | `app/page.jsx`, `app/Console.jsx`, `app/style.css` | Check shortcut access, clipboard fallback, live IST, audio opt-in, mono labels and long addresses at 200% zoom. |
| 6 · Release | Build, screenshot, profiler and route checks | Test production export and hosted preview. Verify canonical links, mobile touch, reduced motion, disabled WebGL and the production domain after release. |

After **each** pass run `npx tsc --noEmit`, `npm run build` and serve `out/` over HTTP. Save screenshots with the tested SHA, dimensions, input method and motion preference. Capture console errors, hydration warnings and layout shifts. Test 1440×900, 1280×720, 390×844 and 320×568 plus one short landscape. Verify at least one real phone before making a device-performance claim.

### Ten release checks

Record a score out of 10 and observable evidence for every row. A pass needs ≥9.5 **on each row**, all required behaviors and repeatable verification. Any broken core action fails its row. Untested rows stay open. After each review, repair the three weakest details first, rerun the same cases and retain the before/after notes. Do not infer frame rates from screenshots or raise a score to clear a gate.

| # | Dimension | Pass criteria |
|---|---|---|
| 01 | Typography and grid | All masks clear glyphs, no collisions or horizontal scroll. Hero and contact remain readable at 200% zoom. |
| 02 | Motion clock | Only one visual tick path. No double interpolation on reduced motion, blank scroll stops or stale triggers after repeated navigation. |
| 03 | Shader | No compile errors. Visible wire-to-glass handoff, cobalt rim and legible previews. Direct-render and no-WebGL paths work. |
| 04 | Palette | Only approved UI tokens and their opacity variants. Green restricted to status. No shadows, neon washes or pill panels. Contrast verified across frames. |
| 05 | Controls | Sound starts off. Activation, focus, drag cancellation, clipboard failure and native pointer fallbacks work. No hidden interactive elements receive focus. |
| 06 | Product deck | Correct cover and identity across all filters, pointer and keyboard. No stretching or clipping. Hidden recordings stop. |
| 07 | Evidence | All numbers trace to a test or artifact. Each diagram and plot is readable without color. Lab scores have baselines, units and limits. |
| 08 | Closing frame | Contact accessible from Index in two actions. Copy confirms success or explains fallback. All external destinations verified. |
| 09 | Components and routes | Same project order across paths, no duplicate control state, no hydration errors. Refresh and Back retain the intended context. |
| 10 | Mobile and accessibility | Pause/resume retains all five stops. Reduced motion works from first paint. No keyboard traps. Inspect real frame times and CLS under the conditions below. |

**Performance protocol.** Profile a warm 20-second traversal, repeated three times, plus a separate cold load. Record device, browser, battery mode, display rate, DPR, median and p95 frame time, slow frames >33ms, LCP and CLS. Aim for a 16.7ms median and p95 ≤20ms on a 60Hz test device, CLS ≤.05, LCP ≤2.5s under the recorded test profile. Observe raw animation-frame timestamps for measurement, independent of GSAP lag smoothing. Count stalls. Exclude time while hidden. Start DPR at min(devicePixelRatio, 1.25 mobile or 1.5 desktop). Over 90 active frames, reduce .25 if average exceeds 20ms, floor .75. Raise .25 only after two consecutive windows below 17ms. If the floor still misses, halve bloom resolution, reduce tessellation and disable bloom in that order. Keep the directory usable throughout.

**Phase 1 status.** The draft branch passed a JS type check. A previous build rendered the blue scene and working labs. Known open risks are chapter reset on pause, color drift from the newly locked palette, oversized text in short viewports and unmeasured real-device frame times. The release checks follow these findings.

## Release verification

Six local passes ran `tsc --noEmit` followed by `npm run build`. The final pass also aligns texture loading with the project deck’s viewport breakpoints. The browser checks covered chapter navigation, preserving position on pause and resume, opening studies, and selecting chart values.

Three 20-second samples on the local production export measured browser animation callbacks. The median interval was 16.7 ms in each sample. The respective 95th percentiles were 16.9, 16.8 and 17.0 ms. These mixed desktop samples included interaction, pauses and drawers. They do not measure GPU presentation time or sustained performance on physical phones. Device heat, battery throttling and independent visual ratings remain unmeasured.
