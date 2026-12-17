# Portfolio system

One locked system for this site. `.claude/motion-reference.md` owns motion and
is authoritative wherever the two could disagree; this file does not restate
its numbers. `AGENTS.md` owns the pinned copy and project list.

Written against the site as it stands, not an aspiration: every token and
component below is in the tree today unless marked **to build**.

---

## 1. Surface

The ground is paper, not obsidian. This is a decision, not an oversight.

Deep-ink surfaces with `rgba(255,255,255,0.08)` hairlines are the house style
of roughly every generated portfolio in circulation; adopting it would cost a
week and land on the most common look available. The light editorial ground is
the part of this site that is not interchangeable, and it is what Rauno
Freiberg's and Emil Kowalski's own sites do. The hairline, the tight display
tracking and the negative space that make those sites read as expensive are
all independent of whether the page is dark.

| Token | Value | Role |
|---|---|---|
| `--base` | `#fdfcf8` | page ground |
| `--surface` | `#f0efe9` | raised panel, inset block |
| `--paper` | `#10100f` | ink: body and display text |
| `--muted` | `#646460` | metadata, captions — 5.59:1 on base |
| `--line` | `rgba(0,0,0,.12)` | the hairline |
| `--signal` | `#2536f6` | the one accent: links, focus, live state |
| `--online` | `#3fb950` | internship availability dot, nothing else |

**The hairline.** One weight, `1px`, one colour, `--line`. It separates; it
never decorates. A rule that could be removed without losing information
should be. No second border colour, no shadow standing in for a border.

**Negative space.** `--edge` (`clamp(20px, 4vw, 112px)`) is the page gutter
and the only horizontal rhythm. Sections breathe by increasing vertical space,
never by adding boxes.

**Card restraint.** Border, fill, radius and shadow each mark a thing as a
separate object. Use them to set off the one element that needs it. Applying
the same radius and shadow to every block is what flattens a page into a
template.

---

## 2. Type

Two families, each with one job.

| Face | Role |
|---|---|
| Archivo Variable | display and body |
| Instrument Serif (italic) | one accented word per view, never two |
| JetBrains Mono Variable (`--mono`) | metadata, figures, labels, code |

**Display.** `letter-spacing: -0.055em` at hero scale, easing toward `-0.02em`
as size drops; tracking is a function of size, not a constant. Headings take
`text-wrap: balance`.

**Mono metadata.** `11px`, `letter-spacing: 0.06em`, `--muted`. Mono carries
reference numbers, counts and figures — the things that are checkable. It is
not used for atmosphere.

**Measure.** Running text stays near 65ch. Display lines cap around 11ch so
they break where intended.

**Figures.** `font-variant-numeric: tabular-nums` anywhere digits stack.

**What is avoided**, because each is a tell: accenting one word of a headline
in a second colour; tracked-out all-caps eyebrows above every heading; meta
strings joined with middle dots; `→` appended to link text.

---

## 3. Motion

`.claude/motion-reference.md` is authoritative: two eases (`enter`, `leave`),
four durations (`fast` `base` `slow` `hero`), and the rules on what may be
animated. It was measured from six reference sites and 69 scattered literals
across this tree were migrated onto it.

The brief's `[0.16, 1, 0.3, 1]` and `{stiffness: 380, damping: 30}` are not
adopted. A spring needs a spring runtime this site does not have, and a third
curve would re-scatter what was just unified. `enter` serves every case the
brief uses an ease-out for.

Three standing constraints, repeated here because they are easy to violate:

- **Smooth scrolling** through `Smooth.jsx` (Lenis), added on the existing
  ticker after the reference sites were measured and three of four were found
  to run it. Off under reduced motion. Nothing is pinned or hijacked.
- **One `gsap.ticker`.** `motion.js` and `Pointer.jsx` hold the only two
  tickers. Pointer work reads every box once per frame, then writes.
- **Reduced motion jumps to the end state** with the same information, never
  a slower version of the same motion.

---

## 4. Primitives

### `MaskedLineReveal` — exists

`SplitText` into line wrappers inside `.mask` (`overflow: hidden`, with
`padding`/`margin` of `0.055em` so descenders are not clipped), lines rising
from below on `enter`. `app/motion.js:291` and `:526`.

Accessibility note already handled there: SplitText rebuilds the accessible
name from its line wrappers, which runs adjacent words together, so the label
is set explicitly. Preserve that on any new use.

### `TactileMagneticButton` — exists

`app/Pointer.jsx`. Elements matched by the magnet selector lean toward the
cursor; every box is read once per ticker frame and then written, so the
frame lays out once. Settle is `translate 0.3s var(--ease-enter)`.

To make a control magnetic, add its selector to the `magnets` query. Do not
attach a `pointermove` listener per element — that reads layout inside the
handler, which is what the batched pass exists to avoid.

### Cards — there are none, and that is the design

The brief this system was written against called for a `SpotlightProjectCard`
with a cursor-tracking border. One was built and wired onto the project
plates, then removed: screenshotting a plate with the class applied and again
with it removed gives identical pixels. The ring was painted and invisible.

This site has no bordered card anywhere. Projects and labs alike are
full-bleed plates with their own mats, separated by hairline rules and
vertical space. A spotlight border is a dark-surface, bordered-card idiom and
there is nothing here for it to light. The blue frame that first looked like
an over-bright spotlight turned out to be part of the artwork.

If a bordered surface is ever added, the treatment for it on paper is ink
density rather than glow - a single masked ring whose colour interpolates
from `--line` to `--signal` toward the cursor, driven by a `@property`
registered number so it animates. That version worked; it is in the history
at the Pass 1 commit rather than carried here as dead code.

### `ScrollProgress` — exists

Progress is read in the existing ticker and written to
`--progress` on `:root` — already declared at `style.css:877` — so any element
can respond by reading one variable. Nothing is scrubbed that the reader
cannot finish by stopping.

---

## 5. Gate

Nothing lands without `bash scripts/audit.sh && npx tsc --noEmit && npm run
build`, in that order, then a look at the result at 1440×900 and 390×844.

Checks any new interactive surface must still pass:

- every focusable element reachable by Tab, each with a visible ring
- no tap target under 44px at 390
- no horizontal overflow at any width
- contrast ≥ 4.5:1 for body text, measured on composited pixels
- zero console errors on a full scroll of the page

---

## 6. Skills available to this repo

Installed with `npx skills add`, gitignored, never vendored.

| Pack | Covers | State |
|---|---|---|
| `greensock/gsap-skills` | core, timeline, ScrollTrigger, plugins, React, performance | working |
| `mobbin/skills` | `search`, `redesign-screen`, `best-practices`, `plain-writing` | installed; the Mobbin MCP it reads needs a paid plan |

GSAP's performance skill and `.claude/motion-reference.md` agree on the
important things — transforms over layout properties, no tween per pointer
event. Where they differ, motion-reference wins, because its numbers were
measured against the six reference sites this site is calibrated to.

Mobbin indexes shipped app and marketing-site UI. It is useful for the
conventional surfaces — a command palette, a dock — where matching what people
already know is the point. It is not useful for the editorial hero, which is
the part that should not look like anything else.
