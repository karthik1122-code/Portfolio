// How each project's type arrives. One voice per project, taken from its film, never shared.
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
gsap.registerPlugin(SplitText);

const pick = (s) => s[Math.floor(Math.random() * s.length)];
// Letters that hold their place while something else stands in for them.
const hold = (chars) => chars.forEach((c) => { c.dataset.c = c.textContent; c.style.width = c.getBoundingClientRect().width + "px"; c.style.display = "inline-block"; c.style.textAlign = "center"; c.style.whiteSpace = "pre"; });
/** @param {Element[]} chars @param {string} set */
const guess = (tl, chars, set, each, turns, gap) => chars.forEach((c, i) => { for (let n = 0; n < turns; n++) tl.call(() => { c.textContent = pick(set); }, undefined, i * each + n * gap); tl.call(() => { c.textContent = /** @type {any} */ (c).dataset.c; }, undefined, i * each + turns * gap); });

const voices = {
  // read as code first, then cleared left to right
  signoff: { type: "words,chars", run(s, tl) { hold(s.chars); guess(tl, s.chars, "/.$_{}<>*=~#", 0.02, 6, 0.045); tl.fromTo(s.chars, { opacity: 0, color: "#9d82ff" }, { opacity: 1, duration: 0.05, stagger: 0.02 }, 0).to(s.chars, { color: "inherit", duration: 0.25, stagger: 0.02 }, 0.28); } },
  // written in blocks, a few bytes at a time
  kvstore: { type: "words,chars", run(s, tl) { tl.fromTo(s.chars, { clipPath: "inset(0 0 100% 0)", y: "0.18em" }, { clipPath: "inset(-10% -10% -20% -10%)", y: 0, duration: 0.34, ease: "steps(4)", stagger: { each: 0.026, from: "start" } }).fromTo(s.chars, { opacity: 0.25 }, { opacity: 1, duration: 0.16, ease: "steps(2)", stagger: { each: 0.03, from: "random" } }, 0.1); } },
  // one word guessed after another
  tinygpt: { type: "words", run(s, tl) { tl.fromTo(s.words, { opacity: 0, filter: "blur(18px)", y: "0.42em", scale: 1.08 }, { opacity: 1, filter: "blur(0px)", y: 0, scale: 1, duration: 0.85, ease: "power3.out", stagger: 0.13 }); } },
  // switched on in no order at all
  nanoscope: { type: "words,chars", run(s, tl) { tl.fromTo(s.chars, { scale: 0, opacity: 0, color: "#e8336c" }, { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(2.2)", stagger: { each: 0.022, from: "random" } }).to(s.chars, { color: "inherit", duration: 0.3, stagger: { each: 0.014, from: "random" } }, 0.4); } },
  // a marker goes over it, and the words are there
  footnote: { type: "words", run(s, tl) { s.words.forEach((w) => { w.style.background = "linear-gradient(var(--hi),var(--hi)) no-repeat 0 60%/0% 78%"; }); tl.fromTo(s.words, { opacity: 0 }, { opacity: 1, duration: 0.01, stagger: 0.09 }, 0.16).fromTo(s.words, { backgroundSize: "0% 78%", clipPath: "inset(-20% 100% -20% 0)" }, { backgroundSize: "100% 78%", clipPath: "inset(-20% 0% -20% -5%)", duration: 0.36, ease: "power2.inOut", stagger: 0.09 }, 0).set(s.words, { backgroundPosition: "100% 60%" }, ">").to(s.words, { backgroundSize: "0% 78%", duration: 0.42, ease: "power3.inOut", stagger: 0.05 }, ">0.12"); } },
  // rolls in like an amount on a till
  comeback: { type: "words,chars", mask: true, run(s, tl) { tl.fromTo(s.chars, { yPercent: (i) => (i % 2 ? -125 : 125) }, { yPercent: 0, duration: 0.8, ease: "expo.out", stagger: 0.022 }); } },
  // a departure board, turning until it's right
  evalkit: { type: "words,chars", run(s, tl) { hold(s.chars); guess(tl, s.chars, "abcdeghknoprsuvxyz", 0.024, 4, 0.075); tl.fromTo(s.chars, { rotationX: -92, transformOrigin: "50% 0%", transformPerspective: 500, opacity: 0 }, { rotationX: 0, opacity: 1, duration: 0.075, ease: "none", repeat: 3, stagger: 0.024 }, 0).fromTo(s.chars, { rotationX: -92 }, { rotationX: 0, duration: 0.3, ease: "back.out(2)", stagger: 0.024, immediateRender: false }, 0.3); } },
  // unfolds from a crease along the top
  dogear: { type: "words", run(s, tl) { tl.fromTo(s.words, { rotationX: -100, skewX: 14, opacity: 0, transformOrigin: "0% 0%", transformPerspective: 700 }, { rotationX: 0, skewX: 0, opacity: 1, duration: 0.95, ease: "back.out(1.5)", stagger: 0.075 }); } },
};

/** Say one line in a project's voice. The text goes back to plain text when it's done. */
export function speak(slug, el, delay = 0) {
  /** @type {any} */ (el).hush?.(); const v = voices[slug], s = SplitText.create(el, { type: v.type, mask: v.mask ? "chars" : undefined, aria: "auto" }), tl = gsap.timeline({ delay, onComplete: () => /** @type {any} */ (el).hush?.() }); el.classList.add("said");
  /** @type {any} */ (el).hush = () => { tl.kill(); s.revert(); /** @type {any} */ (el).hush = null; }; v.run(s, tl); return tl;
}
