import gsap from "gsap";
import Lenis from "lenis";
import { now, old, products } from "../products";
import { demos } from "./demos";
import { dots } from "./dots";
import { print } from "./print";

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/** Everything that moves on the home page. One scroll position and one clock drive all of it. */
export function boot(root) {
  const $ = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)], stop = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { signal: stop.signal, ...o });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, phone = matchMedia("(max-width: 760px)"), fine = matchMedia("(hover: hover) and (pointer: fine)").matches, watch = [];
  const see = (f, o) => { const w = new IntersectionObserver(f, o); watch.push(w); return w; };

  // The Charminar, printed in dots: by day at the top, by night at the end.
  const prints = all(".print").map((c) => print(c, { still, night: Number(c.dataset.night || 0) }));

  // The products start just before they are reached, so nothing loads that nobody sees.
  const start = see((list) => list.forEach((e) => { if (!e.isIntersecting) return; start.unobserve(e.target); const k = e.target.dataset.live; Promise.resolve(demos[k](e.target)).catch((err) => { console.error(err); const p = document.createElement("p"); p.className = "load"; p.textContent = "This one didn’t start. Open the project instead."; e.target.replaceChildren(p); }); }), { rootMargin: "70% 0px" });
  all("[data-live]").forEach((d) => start.observe(d));

  const clocks = all(".clock"), tick = () => { const t = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }).format(new Date()); clocks.forEach((c) => { c.textContent = "Hyderabad " + t; }); }; tick(); const timers = [setInterval(tick, 15000)];
  on($("#copy"), "click", async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText("upparikarthik505@gmail.com"); b.textContent = "Copied"; } catch { b.textContent = "Couldn’t copy"; } setTimeout(() => { b.textContent = "Copy the address"; }, 1800); });

  // Links to a stacked project have to be worked out: once a card is stuck, the browser thinks it is already in view.
  const lenis = still ? null : new Lenis({ lerp: 0.12 }), work = $("#work"), cards = all(".prod");
  const place = (id) => { const i = cards.findIndex((c) => c.id === id), top = work.getBoundingClientRect().top + scrollY; if (i >= 0) return top + cards.slice(0, i).reduce((t, c) => t + c.offsetHeight, 0); const el = document.getElementById(id); return el ? (id === "top" ? 0 : el.getBoundingClientRect().top + scrollY) : null; };
  const go = (id, quick) => { const y = place(old[id] ?? id); if (y === null) return false; if (lenis) lenis.scrollTo(y, { immediate: quick, duration: 1.2 }); else scrollTo(0, y); return true; };
  on(document, "click", (e) => { const a = e.target.closest?.('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; const id = a.getAttribute("href").slice(1); if (go(id)) { e.preventDefault(); history.replaceState(null, "", "#" + id); const el = document.getElementById(id); if (el) { el.tabIndex = -1; el.focus({ preventScroll: true }); } } });
  const said = { projects: "work", about: "experience", method: "footnote", play: "footnote", lab: "work", labs: "work", studies: "work", ...old }, path = location.pathname.split("/").filter(Boolean).pop(), first = location.hash.slice(1) || path; if (first) requestAnimationFrame(() => go(said[first] ?? first, true));
  on(window, "hashchange", () => go(said[location.hash.slice(1)] ?? location.hash.slice(1)));

  const bar = $(".bar"), index = $(".index"), links = all(".index a"), inks = all("[data-ink]"), nav = all(".bar nav a"); let was = 0, down = false, lit = -1; const lamp = $(".index i");
  const track = () => { const y = scrollY; if (Math.abs(y - was) > 8) { down = y > was && y > innerHeight * 0.6; was = y; } const w = work.getBoundingClientRect(); bar.classList.toggle("away", down || (w.top < 60 && w.bottom > innerHeight * 0.7)); index.classList.toggle("up", w.top < innerHeight * 0.35 && w.bottom > innerHeight * 0.85); let at = 0, sum = w.top; cards.forEach((c, i) => { if (sum <= innerHeight * 0.5) at = i; sum += c.offsetHeight; }); if (at !== lit) { lit = at; const l = links[at], x = l.offsetLeft + l.offsetWidth / 2; if (still) gsap.set(lamp, { x: l.offsetLeft, scaleX: l.offsetWidth / 100 }); else { gsap.to(lamp, { x: l.offsetLeft, scaleX: l.offsetWidth / 100, duration: 0.6, ease: "power3.inOut" }); } l.parentElement.scrollTo({ left: x - innerWidth / 2, behavior: still ? "auto" : "smooth" }); } links.forEach((l, i) => (i === at ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current"))); let ink = "light"; inks.forEach((s) => { const r = s.getBoundingClientRect(); if (r.top < 40 && r.bottom > 40) ink = s.dataset.ink; }); bar.classList.toggle("dark", ink === "dark"); bar.classList.toggle("solid", y > innerHeight * 0.85); nav.forEach((n) => { const r = document.querySelector(n.hash).getBoundingClientRect(); if (r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5) n.setAttribute("aria-current", "true"); else n.removeAttribute("aria-current"); }); };
  on(window, "scroll", track, { passive: true }); track();
  if (still) return () => { stop.abort(); watch.forEach((w) => w.disconnect()); timers.forEach(clearInterval); prints.forEach((f) => f()); };

  // Headlines rise line by line, once.
  const rise = see((list) => list.forEach((e) => { if (!e.isIntersecting) return; rise.unobserve(e.target); gsap.fromTo(e.target.querySelectorAll(".rw-i"), { yPercent: 112 }, { yPercent: 0, duration: 1, stagger: 0.06, ease: "expo.out" }); }), { threshold: 0.3 });
  all("h1, .road h2, .skills h2, .end h2").forEach((h) => { [...h.childNodes].forEach((node) => { if (node.nodeType === 1 && node.classList.contains("sr")) return; const words = (t) => t.split(" ").flatMap((w, i, a) => { const gap = i < a.length - 1 ? [" "] : []; if (!w) return gap; const o = document.createElement("span"), n = document.createElement("span"); o.className = "rw"; n.className = "rw-i"; n.textContent = w; o.append(n); return [o, ...gap]; }); if (node.nodeType === 3) node.replaceWith(...words(node.textContent)); else node.replaceChildren(...words(node.textContent)); }); if (h.tagName === "H1") return; gsap.set(h.querySelectorAll(".rw-i"), { yPercent: 112 }); rise.observe(h); });
  // First screen: letters swing up, then the rest.
  const ctx = gsap.context(() => {
    if (scrollY < 40 && !first) gsap.timeline().from(".hero h1 .rw-i", { yPercent: 112, duration: 1.1, stagger: 0.045, ease: "expo.out" }, 0.15).from(".hero .intro, .hero .go, .hero .now, .hero .clock", { y: 18, opacity: 0, duration: 0.9, stagger: 0.07, ease: "power3.out" }, 0.6);
  }, root);
  // Letters lean out of the way of the cursor: heavier where it is, thinner around it.
  if (fine) all(".big").forEach((big) => { const ls = [...big.querySelectorAll("i")], set = ls.map((l) => gsap.quickTo(l, "--w", { duration: 0.5, ease: "power3" })), wide = ls.map((l) => gsap.quickTo(l, "--d", { duration: 0.5, ease: "power3" })); gsap.set(ls, { "--w": 440, "--d": 100 }); let mid = []; const area = big.closest("section"), size = () => { mid = ls.map((l) => { const r = l.getBoundingClientRect(); return r.left + r.width / 2; }); }; size(); on(area, "pointerenter", size); on(area, "pointermove", (e) => { const r = big.getBoundingClientRect(), near = clamp(1 - Math.abs(e.clientY - r.top - r.height / 2) / (r.height * 1.1)); ls.forEach((_, i) => { const p = clamp(1 - Math.abs(e.clientX - mid[i]) / (innerWidth * 0.17)) * near; set[i](440 - near * 200 + p * 420); wide[i](100 - near * 8 + p * 14); }); }); on(area, "pointerleave", () => { ls.forEach((_, i) => { set[i](440); wide[i](100); }); }); });
  // Right now: each line rolls into the next.
  const line = $("#now"); let turn = 0; timers.push(setInterval(() => { if (document.hidden) return; turn = (turn + 1) % now.length; gsap.to(line, { yPercent: -110, opacity: 0, duration: 0.35, ease: "power2.in", onComplete: () => { line.textContent = now[turn]; gsap.fromTo(line, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.55, ease: "power3.out" }); } }); }, 3200));
  // The name at the end comes up letter by letter.
  const sign = see(([e]) => { if (!e.isIntersecting) return; sign.disconnect(); gsap.to(".end .big i", { yPercent: 0, duration: 1.2, stagger: 0.035, ease: "expo.out" }); }, { threshold: 0.3 }); gsap.set(".end .big i", { yPercent: 115 }); sign.observe($(".end .big"));
  // A small engraving follows the cursor over project names.
  if (fine) { const peek = $(".peek"), pics = all("[data-peek]"), px = gsap.quickTo(peek, "x", { duration: 0.55, ease: "power3" }), py = gsap.quickTo(peek, "y", { duration: 0.55, ease: "power3" }), tilt = gsap.quickTo(peek, "rotation", { duration: 0.6, ease: "power3" }); all(".row a, .skills ul:first-of-type li a").forEach((a) => { const id = a.getAttribute("href").slice(1); on(a, "pointerenter", (e) => { if (!peek.classList.contains("on")) gsap.set(peek, { x: e.clientX - 128, y: e.clientY + 26 }); pics.forEach((p) => p.classList.toggle("on", p.dataset.peek === id)); peek.classList.add("on"); }); on(a, "pointermove", (e) => { px(e.clientX - 128); py(e.clientY + (e.clientY > innerHeight - 220 ? -190 : 26)); tilt(clamp(e.movementX * 0.9, -9, 9)); }); on(a, "pointerleave", () => { peek.classList.remove("on"); tilt(0); }); });
    // The two main buttons lean towards the cursor.
    all(".go .btn").forEach((b) => { const bx = gsap.quickTo(b, "x", { duration: 0.5, ease: "power3" }), by = gsap.quickTo(b, "y", { duration: 0.5, ease: "power3" }); on(b, "pointermove", (e) => { const r = b.getBoundingClientRect(); bx((e.clientX - r.left - r.width / 2) * 0.18); by((e.clientY - r.top - r.height / 2) * 0.3); }); on(b, "pointerleave", () => { bx(0); by(0); }); }); }
  // The promise lights up word by word.
  const vow = $(".vow p"), text = vow.textContent; vow.setAttribute("aria-label", text); vow.replaceChildren(...text.split(" ").flatMap((w) => { const s = document.createElement("span"); s.className = "word"; s.textContent = w; s.setAttribute("aria-hidden", "true"); return [s, " "]; })); const words = [...vow.querySelectorAll(".word")];
  const field = dots($("#dots")), says = all(".says p"), proof = $(".proof"), road = $(".road"), lamps = $(".lamps"), posts = all(".lamps li"), hero = $(".hero"), plates = all(".in"), scenes = all(".stage > img"), wins = all(".win"); let mx = -999, my = -999; document.fonts.ready.then(() => field.lay());
  let w = innerWidth; on(window, "resize", () => { if (innerWidth !== w || !phone.matches) { w = innerWidth; field.lay(); } }); on(proof, "pointermove", (e) => { mx = e.clientX; my = e.clientY; }); on(proof, "pointerleave", () => { mx = my = -999; });
  let eased = 0; const through = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
  const frame = (time) => {
    lenis?.raf(time * 1000); const h = innerHeight, y = scrollY;
    if (y < h * 1.6) { const p = clamp(y / h); hero.style.transform = p ? `translateY(${-p * 7}%) scale(${1 - p * 0.05})` : ""; }
    const v = vow.getBoundingClientRect(); if (v.top < h && v.bottom > 0) { const p = clamp((h * 0.82 - v.top) / (v.height + h * 0.28)) * (words.length + 3); words.forEach((s, i) => { s.style.opacity = String(clamp(0.22 + (p - i) * 0.42, 0.22, 1)); }); }
    if (innerWidth >= 1000 && h >= 640) plates.forEach((p, i) => { const n = cards[i + 1]; if (!n) return; const t = clamp(1 - n.getBoundingClientRect().top / h); p.style.transform = t ? `translateY(${-t * 10}%)` : ""; });
    const roomy = innerWidth >= 1000 && h >= 640; scenes.forEach((c, i) => { const b = c.parentElement.getBoundingClientRect(); if (b.bottom < 0 || b.top > h) return; const rest = roomy ? c.parentElement.offsetTop : 0, t = clamp((b.top - rest) / (h - rest), -1, 1), l = clamp((1 - t) * 1.35 - 0.12); c.style.transform = `translateY(${t * 7}%) scale(${1 + Math.max(0, t) * 0.12})`; if (l >= 1) c.classList.add("done"); else { c.classList.remove("done"); c.style.setProperty("--l", l.toFixed(3)); } const v = wins[i], q = clamp(t * 1.15); if (roomy) v.style.transform = q ? `translateY(${q * 34}%) scale(${1 - q * 0.1})` : ""; });
    const pr = proof.getBoundingClientRect(); if (pr.top < h && pr.bottom > 0) { const p = through(proof) * 5.35, s = Math.floor(p), f = p - s, target = Math.min(5, s + clamp((f - 0.42) / 0.58)); eased += (target - eased) * 0.16; if (Math.abs(target - eased) > 1.5) eased = target; field.draw(clamp(eased, 0, 5), time, mx, my); says.forEach((t, i) => { const d = eased - i, o = clamp(1 - Math.abs(d) * 3.2); t.style.opacity = String(o); t.style.transform = `translateY(${-d * 70}px)`; t.style.visibility = o ? "visible" : "hidden"; }); }
    const rr = road.getBoundingClientRect(); if (rr.top < h && rr.bottom > 0) { if (!phone.matches) lamps.style.transform = `translateX(${-through(road) * (lamps.scrollWidth - innerWidth)}px)`; posts.forEach((l) => { const r = l.getBoundingClientRect(), lit = phone.matches ? r.top < h * 0.72 : r.left < innerWidth * 0.64; if (l.classList.contains("next")) { if (lit && !l.dataset.f) { l.dataset.f = "1"; l.classList.add("flick"); } } else l.classList.toggle("lit", lit); }); }
  };
  gsap.ticker.add(frame); gsap.ticker.lagSmoothing(0);
  const next = $(".next"), mail = $(".next a"); for (const t of ["pointerenter", "focus"]) on(mail, t, () => next.classList.add("lit")); for (const t of ["pointerleave", "blur"]) on(mail, t, () => next.classList.remove("lit"));
  return () => { stop.abort(); watch.forEach((x) => x.disconnect()); timers.forEach(clearInterval); gsap.ticker.remove(frame); prints.forEach((f) => f()); ctx.revert(); lenis?.destroy(); };
}
