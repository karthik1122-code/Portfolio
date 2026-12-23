# Motion reference

Read before any motion change. Use these values; never invent a one-off curve
or duration. Measured from anthropic.com, linear.app, stripe.com, vercel.com,
apple.com and gsap.com/showcase at 1440x900 and 390x844 on 16 Dec 2026.

## Eases — two, named

| Name | GSAP | CSS mirror | Use |
|---|---|---|---|
| enter | `CustomEase "enter"` | `var(--ease-enter)` | anything arriving, opening, settling |
| leave | `CustomEase "leave"` | `var(--ease-leave)` | anything departing or collapsing |

Both are registered once in `app/motion.js` from the same two control points,
`0.22, 1, 0.36, 1` and `0.55, 0, 1, 0.45`, and mirrored as CSS custom
properties, so a curve cannot drift between a tween and a transition.

Every other curve is a fork and should be migrated, not extended. Never
`ease-in` on something the user is waiting for: it delays the moment they
are watching.

## Durations — one scale

| Token | Seconds | Use |
|---|---|---|
| fast | 0.15 | hover, press, colour, focus ring |
| base | 0.3 | entrances, state changes, almost everything |
| slow | 0.6 | section reveals, scroll-linked only |
| hero | 0.9 | page-load sequence only, once per page |
| scene | 2.6 | the evidence marks acting out their test, once when seen and again on "Run again" |

All six references cluster between 0.1s and 0.35s. Long values (0.7s–1.4s)
appear only on hero reveals that play once, which is what `hero` is for and
the only place it may be used. Anything above `base` needs a reason in the
diff.

## Rules

- Animate only `x`, `y`, `scale`, `rotation`, `opacity`, `clipPath`. Nothing
  that triggers layout: no `height`, `top`, `width`, `margin`.
- Layout changes use GSAP Flip, not animated box properties.
- Desktop pins and scroll-linked work go inside
  `gsap.matchMedia()` at `(min-width: 760px)`, matching the existing
  breakpoint in `app/motion.js`. Phones get the end state.
- `useGSAP` scoped to a container ref, so cleanup is automatic and selectors
  cannot escape the component.
- Pointer-follow uses `gsap.quickTo`, never a tween per `pointermove`.
- One `gsap.ticker`. Read layout once per frame; never inside a listener.
- Under `prefers-reduced-motion: reduce`, jump to the end state immediately.
  The same information must be present, not a slower version of the motion.
- CSS transitions are for `fast` hover colour and opacity only. Anything
  sequenced, interruptible or scroll-linked belongs in GSAP.
- Smooth scrolling, via Lenis, on the existing gsap.ticker and off under
  reduced motion. This reverses the earlier rule: three of the four reference
  portfolios run Lenis and the fourth uses CSS smooth scrolling, and the
  weight their pages have under the hand is largely that. No second rAF loop,
  and lagSmoothing off so a long frame does not make the page jump. Scroll
  position is still the browser's; nothing is pinned or hijacked.
- Body copy. Headlines may mask-reveal once; paragraphs never move.
- Navigation. It is present at load and stays still.
- Numbers and data. Stripe, Linear and Vercel all render figures outright;
  nothing counts up.
- Anything on a keyboard-initiated action.
- More than one continuously moving element per page. Stripe has its gradient,
  gsap.com has its marquee, and that is the whole budget.
- Anthropic and Vercel animate essentially nothing above the fold and still
  read as the most expensive pages of the six.

## Marks that travel

`app/Travel.jsx` moves the first screen's marks into their projects as the
reader scrolls. Its state comes from box positions alone, never from time, so
it reverses and survives a jump. Desktop only; a phone and reduced motion get
each strip drawn in place. It uses no easing of its own beyond `settle`.
