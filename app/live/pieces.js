// The pieces: one close-up of each product and how it moves. The home page, the films and the covers all use these.
const tag = (k, t) => `<span class="tag ${k}">${t}</span>`;
/** @type {Record<string, { html: string, play: (t: gsap.core.Timeline, q: (s: string) => NodeListOf<HTMLElement>) => any }>} */
export const PIECES = {
  signoff: {
    html: `<small>An AI agent wants to</small><h3>Refund a payment</h3><p class="huge">₹5,000</p><div class="st"><span class="a">${tag("wait", "Checking 15 rules")}</span><span class="b">${tag("approve", "On hold until you say yes")}</span></div><div class="bt"><b>Approve</b><i>Refuse</i></div>`,
    play: (t, q) => t.from(q(".huge"), { yPercent: 40, opacity: 0, duration: 0.6 }, 0.2).to(q(".a"), { yPercent: -110, duration: 0.45, ease: "power3.inOut" }, 1.25).fromTo(q(".b"), { yPercent: 110 }, { yPercent: 0, duration: 0.45, ease: "power3.inOut" }, 1.25).from(q(".bt>*"), { y: 40, opacity: 0, duration: 0.5, stagger: 0.08 }, 1.55),
  },
  kvstore: {
    html: `<div class="r"><span>name</span><span>Karthik</span></div><div class="r"><span>lang</span><span>Telugu</span></div><div class="r"><span>score</span><span>131</span></div><div class="r cut"><span>city</span><span class="ty">Hyderabad</span></div><div class="st"><span class="a">${tag("allow", "Running")}</span><span class="b">${tag("deny", "Power cut, mid-write")}</span></div>`,
    play: (t, q) => t.from(q(".r:not(.cut)"), { x: -60, opacity: 0, duration: 0.5, stagger: 0.12 }, 0.1).from(q(".cut"), { opacity: 0, duration: 0.2 }, 0.7).fromTo(q(".ty"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 48% 0 0)", duration: 0.6, ease: "none" }, 0.8).to(q(".cut"), { backgroundColor: "#ffdfe0", color: "#b3121b", duration: 0.05 }, 1.42).fromTo(q(".pc"), { x: -26 }, { x: 0, duration: 0.6, ease: "elastic.out(1.4,.25)" }, 1.42).to(q(".a"), { yPercent: -110, duration: 0.1 }, 1.42).fromTo(q(".b"), { yPercent: 110 }, { yPercent: 0, duration: 0.1 }, 1.42),
  },
  tinygpt: {
    html: `<p class="huge lead">the river<br>rises in <span class="slot"><span>the</span><span>a</span><span>slow</span></span></p><div class="ch"><b>slow</b><i>the</i><i>a</i></div>`,
    play: (t, q) => t.from(q(".lead"), { opacity: 0, filter: "blur(24px)", duration: 0.7 }, 0.1).fromTo(q(".slot>span"), { yPercent: 0 }, { yPercent: -100, duration: 0.4, ease: "power3.inOut" }, 0.9).to(q(".slot>span"), { yPercent: -200, duration: 0.55, ease: "back.out(1.3)" }, 1.5).from(q(".ch>*"), { y: 60, opacity: 0, duration: 0.5, stagger: 0.08 }, 0.5).fromTo(q(".ch>b"), { scale: 1 }, { keyframes: { scale: [1, 0.88, 1.06, 1] }, duration: 0.5 }, 1.45),
  },
  nanoscope: {
    html: `<div class="sw"><h3>Places</h3><span class="tg2"><i></i></span></div><p class="wl"><b>kitchen</b> <b>park</b> <b>garden</b> <b>forest</b></p>`,
    play: (t, q) => t.fromTo(q(".tg2 i"), { x: 0 }, { x: 104, duration: 0.4, ease: "back.out(1.6)" }, 1).fromTo(q(".tg2"), { backgroundColor: "#e7d5dc" }, { backgroundColor: "#d6195b", duration: 0.25 }, 1).fromTo(q(".wl b"), { backgroundSize: "0% 100%", color: "#c9b4bd" }, { backgroundSize: "100% 100%", color: "#fff", duration: 0.45, stagger: 0.13 }, 1.15),
  },
  footnote: {
    html: `<div class="ask"><span class="ty">How do I skip the other callbacks?</span></div><p class="huge lead"><mark>Call next('route')</mark></p><small class="src">From guide / using middleware</small>`,
    play: (t, q) => t.fromTo(q(".ty"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.95, ease: "steps(26)" }, 0.15).from(q(".lead"), { y: 50, opacity: 0, duration: 0.5 }, 1.2).fromTo(q("mark"), { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: 0.6, ease: "power2.inOut" }, 1.45).from(q(".src"), { opacity: 0, y: 20, duration: 0.4 }, 1.8),
  },
  comeback: {
    html: `<small>Payment failed</small><p class="huge">₹6,900</p><p class="why">The bank timed out</p><div class="st"><span class="a">${tag("deny", "Finding out why")}</span><span class="b">${tag("approve", "Try once more, if you agree")}</span></div>`,
    play: (t, q) => t.from(q(".huge"), { yPercent: 40, opacity: 0, duration: 0.6 }, 0.15).from(q(".why"), { opacity: 0, x: -40, duration: 0.5 }, 0.75).to(q(".a"), { yPercent: -110, duration: 0.45, ease: "power3.inOut" }, 1.4).fromTo(q(".b"), { yPercent: 110 }, { yPercent: 0, duration: 0.45, ease: "power3.inOut" }, 1.4),
  },
  evalkit: {
    html: `<div class="bars"><div><i style="--h:.1"></i><span>Without search</span></div><div><i class="hot" style="--h:1"></i><span>With search</span></div></div><div class="st"><span class="a">${tag("wait", "Better, or lucky?")}</span><span class="b">${tag("allow", "Better. Not just luck.")}</span></div>`,
    play: (t, q) => t.from(q(".bars i"), { scaleY: 0, duration: 0.9, stagger: 0.18, ease: "back.out(1.3)" }, 0.15).to(q(".a"), { yPercent: -110, duration: 0.45, ease: "power3.inOut" }, 1.5).fromTo(q(".b"), { yPercent: 110 }, { yPercent: 0, duration: 0.45, ease: "power3.inOut" }, 1.5),
  },
  dogear: {
    html: `<i class="ear"></i><h3>Monday sync</h3><p class="ln">Pricing stays free until January</p><p class="ln on">Priya will redesign sign-up by Friday</p><div class="ch"><b>Priya</b><i>Friday</i></div>`,
    play: (t, q) => t.fromTo(q(".on"), { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: 0.55, ease: "power3.inOut" }, 0.75).fromTo(q(".ear"), { width: 0, height: 0 }, { width: 150, height: 150, duration: 0.6, ease: "back.out(1.5)" }, 1.05).from(q(".ch>*"), { y: -70, opacity: 0, duration: 0.55, stagger: 0.1, ease: "back.out(1.6)" }, 1.35),
  },
};
