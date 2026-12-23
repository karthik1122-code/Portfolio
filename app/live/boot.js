import gsap from "gsap";
import Lenis from "lenis";
import { old, products } from "../products";
import { dots } from "./dots";

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
// Ink for the bar and the index, which sit on whatever colour is in front.
const DARK = { nanoscope: "#2b0513", footnote: "#0d3325", evalkit: "#0d1b4a", dogear: "#161613" };

/** Everything that moves on the home page. One scroll position and one clock drive all of it. */
export function boot(root) {
  const $ = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)], stop = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { signal: stop.signal, ...o });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, phone = matchMedia("(max-width: 760px)"), fine = matchMedia("(hover: hover) and (pointer: fine)").matches, watch = [], timers = [];
  const see = (f, o) => { const w = new IntersectionObserver(f, o); watch.push(w); return w; };
  const wall = $(".wall"), room = $(".room"), cards = all(".prod"), stages = all(".slab"), fields = all(".fields i"), heads = all(".prod header"), links = all(".index a"), index = $(".index"), bar = $(".bar"), nav = all(".bar nav a"), intro = $(".open"), N = cards.length;

  // Every slab is a screen. It holds a few seconds of its film and rests on the frame its poster shows. The one facing you plays, and so do the ones going past in the opening.
  const films = stages.map((el) => el.querySelector("video")), run = films.map(() => false);
  const roll = (i, go, top) => { if (run[i] === go) return; run[i] = go; const v = films[i], [from, , cue] = products[i].cut; if (go) v.play().catch(() => { if (v.paused) run[i] = false; }); else v.pause(); if (top || !go || !v.currentTime) v.currentTime = cue - from; };
  on(document, "click", (e) => { const a = e.target.closest?.('a[href^="/work/"]'); if (!a) return; const i = products.findIndex((p) => a.pathname === `/work/${p.slug}/`); if (i >= 0 && !films[i].paused) try { sessionStorage.setItem("film", products[i].slug + " " + (products[i].cut[0] + films[i].currentTime)); } catch { /* storage blocked */ } }, { capture: true });
  let fly = false, lenis = null, pw = 1000, ph = 600, mid = 380, gone = false;
  const lay = () => {
    const can = !still && innerWidth >= 1000 && innerHeight >= 620; if (can !== fly) { fly = can; root.classList.toggle("fly", fly); if (!fly) { stages.forEach((s) => { s.style.transform = s.style.visibility = ""; s.tabIndex = 0; s.classList.remove("front"); }); root.style.removeProperty("--ink"); root.style.removeProperty("--on-ink"); heads.forEach((h) => { h.style.cssText = ""; h.inert = false; }); intro.style.cssText = ""; intro.inert = false; } }
    if (fly) { const free = innerHeight - 280; pw = Math.min(innerWidth * 0.68, (free * 16) / 9); ph = (pw * 9) / 16; mid = 72 + free / 2; } if (!fly) return; root.style.setProperty("--long", (N + 1.35) * 100 + "svh"); room.style.setProperty("--pw", pw + "px"); room.style.setProperty("--ph", ph + "px"); room.style.setProperty("--cy", mid + "px");
  };
  lay();
  const clocks = all(".clock"), tick = () => { const t = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }).format(new Date()); clocks.forEach((c) => { c.textContent = "Hyderabad " + t; }); }; tick(); timers.push(setInterval(tick, 15000));
  on($("#copy"), "click", async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText("upparikarthik505@gmail.com"); b.textContent = "Copied"; } catch { b.textContent = "Couldn’t copy"; } setTimeout(() => { b.textContent = "Copy the address"; }, 1800); });

  // Links. A project on the wall has no place of its own in the page, so its scroll position is worked out.
  if (!still) lenis = new Lenis({ lerp: 0.11 });
  const place = (id) => { if (id === "top" || id === "work") return 0; const i = cards.findIndex((c) => c.id === id); if (fly && i >= 0) return wall.offsetTop + innerHeight * (1 + i); const el = document.getElementById(id); return el ? el.getBoundingClientRect().top + scrollY - (i >= 0 ? 70 : 0) : null; };
  const go = (id, quick = false) => { const y = place(old[id] ?? id); if (y === null) return false; if (lenis) lenis.scrollTo(y, { immediate: quick, duration: 1.5, easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2) }); else scrollTo(0, y); return true; };
  on(document, "click", (e) => { const a = e.target.closest?.('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; const id = a.getAttribute("href").slice(1); if (go(id)) { e.preventDefault(); history.replaceState(null, "", id === "top" ? location.pathname : "#" + id); const el = cards.find((c) => c.id === id)?.querySelector("header") ?? document.getElementById(id); if (el) { el.tabIndex = -1; setTimeout(() => el.focus({ preventScroll: true }), fly ? 1000 : 0); } } });
  const said = { projects: "signoff", work: "work", about: "experience", method: "footnote", play: "footnote", lab: "signoff", labs: "signoff", studies: "signoff", ...old }, path = location.pathname.split("/").filter(Boolean).pop(), first = location.hash.slice(1) || path; if (first) requestAnimationFrame(() => go(said[first] ?? first, true));
  on(window, "hashchange", () => go(said[location.hash.slice(1)] ?? location.hash.slice(1)));

  let was = 0, down = false;
  const track = () => { const y = scrollY; root.classList.toggle("below", y > wall.offsetTop + wall.offsetHeight - 80); if (Math.abs(y - was) > 8) { down = y > was && y > wall.offsetTop + wall.offsetHeight - innerHeight; was = y; } bar.classList.toggle("away", down); bar.classList.toggle("solid", y > innerHeight * 0.3 && !(fly && y < wall.offsetHeight - innerHeight)); nav.forEach((n) => { const t = n.hash === "#signoff" ? wall : document.querySelector(n.hash), r = t.getBoundingClientRect(); if (r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5) n.setAttribute("aria-current", "true"); else n.removeAttribute("aria-current"); }); };
  on(window, "scroll", track, { passive: true }); track();
  const end = () => { gone = true; stop.abort(); watch.forEach((w) => w.disconnect()); timers.forEach(clearInterval); lenis?.destroy(); };
  if (still) return end;
  let warm = false; const ready = () => { warm = !/** @type {any} */ (navigator).connection?.saveData; }; if (document.readyState === "complete") ready(); else on(window, "load", ready); 
  const near = see((list) => list.forEach((e) => { if (!fly) roll(stages.indexOf(e.target), e.isIntersecting); }), { threshold: 0.6 }); stages.forEach((el) => near.observe(el));

  // Headlines rise word by word.
  const rise = see((list) => list.forEach((e) => { if (!e.isIntersecting) return; rise.unobserve(e.target); gsap.to(e.target.querySelectorAll(".rw-i"), { yPercent: 0, duration: 1, stagger: 0.045, ease: "expo.out" }); }), { threshold: 0.3 });
  all("h1, .road h2, .skills h2, .end h2").forEach((h) => { [...h.childNodes].forEach((node) => { if (node.nodeType === 1 && node.classList.contains("sr")) return; const words = (t) => t.split(" ").flatMap((w, i, a) => { const gap = i < a.length - 1 ? [" "] : []; if (!w) return gap; const o = document.createElement("span"), n = document.createElement("span"); o.className = "rw"; n.className = "rw-i"; n.textContent = w; o.append(n); return [o, ...gap]; }); if (node.nodeType === 3) node.replaceWith(...words(node.textContent)); else node.replaceChildren(...words(node.textContent)); }); gsap.set(h.querySelectorAll(".rw-i"), { yPercent: 112 }); rise.observe(h); });

  // Drag the wall sideways, or press a screen at the side to go to it.
  let grab = null;
  on(room, "pointerdown", (e) => { if (!fly || e.button || e.target.closest("header a,.open a,.index a,button")) return; e.preventDefault(); grab = { x: e.clientX, y: scrollY, to: scrollY, far: false, on: e.target.closest(".slab") }; });
  on(window, "pointermove", (e) => { if (!grab) return; const d = e.clientX - grab.x; if (Math.abs(d) > 6) { grab.far = true; document.body.classList.add("dragging"); } if (grab.far) { grab.to = grab.y - d * 1.8; lenis.scrollTo(grab.to, { lerp: 0.18 }); } });
  on(window, "pointerup", () => { if (grab && !grab.far && grab.on) { const el = grab.on; if (el.classList.contains("front")) location.href = el.href; else go(cards[stages.indexOf(el)].id); } if (grab?.far) { const s = clamp(Math.round((grab.to - wall.offsetTop) / innerHeight), 0, N); lenis.scrollTo(wall.offsetTop + s * innerHeight, { duration: 0.9 }); } grab = null; document.body.classList.remove("dragging"); });
  on(room, "click", (e) => { if (fly && e.detail && e.target.closest(".slab") && !e.metaKey && !e.ctrlKey) e.preventDefault(); });
  // Over the cover that faces you, the cursor carries a label.
  if (fine) { const tip = $(".peek"), x = gsap.quickTo(tip, "x", { duration: 0.35, ease: "power3" }), y = gsap.quickTo(tip, "y", { duration: 0.35, ease: "power3" }); on(room, "pointermove", (e) => { const over = fly && !grab?.far && !!e.target.closest(".front"); if (over && !tip.classList.contains("on")) gsap.set(tip, { x: e.clientX, y: e.clientY }); tip.classList.toggle("on", over); x(e.clientX); y(e.clientY); }); on(room, "pointerleave", () => tip.classList.remove("on")); }
  on(window, "keydown", (e) => { if (!fly || !/^Arrow(Left|Right)$/.test(e.key) || e.target.closest("input,dialog,.opts") || scrollY > wall.offsetHeight) return; const s = clamp(Math.round((scrollY - wall.offsetTop) / innerHeight) + (e.key === "ArrowRight" ? 1 : -1), 0, N); lenis.scrollTo(wall.offsetTop + s * innerHeight, { duration: 1.1 }); });

  // The name at the end: dark until the cursor's light finds it. Letters near the light get heavier.
  const sign = $(".sign"), lit = $(".lit"), sets = all(".big").map((b) => [...b.querySelectorAll("i")]); gsap.set(sets.flat(), { yPercent: 115, "--w": 500, "--d": 100 });
  const up = see(([e]) => { if (!e.isIntersecting) return; up.disconnect(); sets.forEach((s) => gsap.to(s, { yPercent: 0, duration: 1.2, stagger: 0.035, ease: "expo.out" })); }, { threshold: 0.25 }); up.observe(sign);
  let lx = 0.5, ly = 0.5, tx = 0.5, ty = 0.5, held = false; if (fine) { on($(".end"), "pointermove", (e) => { const r = sign.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; held = true; }); on($(".end"), "pointerleave", () => { held = false; }); }

  const field = dots($("#dots")), says = all(".says p"), proof = $(".proof"), road = $(".road"), lamps = $(".lamps"), posts = all(".lamps li"); let mx = -999, my = -999, ex = 0.5, ey = 0.44, gx = 0.5, gy = 0.44; document.fonts.ready.then(() => field.lay());
  let w = innerWidth; on(window, "resize", () => { lay(); if (innerWidth !== w || !phone.matches) { w = innerWidth; field.lay(); } }); on(proof, "pointermove", (e) => { mx = e.clientX; my = e.clientY; }); on(proof, "pointerleave", () => { mx = my = -999; }); if (fine) on(room, "pointermove", (e) => { gx = 0.5 + (e.clientX / innerWidth - 0.5) * 0.16; gy = 0.44 + (e.clientY / innerHeight - 0.5) * 0.12; });
  const show = { in: 0 }; gsap.to(show, { in: 1, duration: 2.2, ease: "expo.out", delay: 0.1 }); let at = -2;
  const step = 38 * Math.PI / 180;

  /** Eight slabs on the inside of a ring. s is the scroll: 0 stands back and sees them all, 1 faces the first. The slab in front pours its colour over the page. */
  const hang = (time, s) => {
    const n = Math.min(N - 1, Math.max(0, s - 1)), f = n - Math.floor(n), base = Math.floor(n), slide = smooth(clamp((f - 0.24) / 0.52)), p = base + slide, out = 1 - smooth(clamp(s / 0.82)), leave = clamp((s - N - 0.1) / 0.7), turn = p + out * (time * 0.16 - 0.5) + (1 - show.in) * 2.4;
    const R = (pw / 2 + 24) / Math.tan(step / 2), far = out * pw * 1.42 + (1 - show.in) * 3200, lift = out * innerHeight * -0.1; ex += (gx - ex) * 0.06; ey += (gy - ey) * 0.06; room.style.setProperty("--ex", (ex * 100).toFixed(2) + "%"); room.style.setProperty("--ey", (ey * 100).toFixed(2) + "%");
    stages.forEach((el, i) => {
      let d = (((i - turn) % N) + N) % N; if (d > N / 2) d -= N; const a = d * step, deg = Math.abs(a); if (deg > 1.62) { el.style.visibility = "hidden"; return; } el.style.visibility = "visible"; const x = R * Math.sin(a), z = R * (1 - Math.cos(a)) - far, flat = out < 0.001 && Math.abs(d) < 0.001;
      el.style.transform = flat ? "none" : `translate3d(${x.toFixed(2)}px,${(lift + (out ? Math.sin(time * 0.7 + i * 1.7) * 9 * out : 0)).toFixed(2)}px,${z.toFixed(2)}px) rotateY(${(-a * 57.2958).toFixed(3)}deg)`;
      if (at < 0) roll(i, !!warm && Math.abs(d) < 1.45);
    });
    // The next colour opens from the side it arrives on.
    fields.forEach((el, i) => { const t = i < base || (i === 0 && base === 0) ? (i === 0 ? smooth(clamp((s - 0.34) / 0.5)) : 1) : i === base ? 1 : i === base + 1 ? slide : 0, shown = t > 0 && i >= base; el.style.visibility = shown ? "visible" : "hidden"; if (shown) { el.style.clipPath = t >= 1 ? "none" : `circle(${(t * 128).toFixed(2)}% at ${i === 0 ? 50 : (100 - t * 50).toFixed(1)}% 44%)`; } });
    heads.forEach((h, i) => { const d = i - p, o = clamp(1 - Math.abs(d) * 3.4) * clamp((s - 0.62) / 0.26); h.style.opacity = o.toFixed(3); h.style.visibility = o > 0.01 ? "visible" : "hidden"; h.style.transform = `translateX(${(d * 120).toFixed(1)}px)`; });
    intro.style.opacity = String(clamp(1 - s * 2.6)); intro.style.transform = `translateY(${-s * 90}px)`; intro.style.visibility = s < 0.4 ? "visible" : "hidden"; index.style.opacity = String(clamp((s - 0.6) / 0.3) * (1 - leave)); index.style.visibility = s > 0.6 && leave < 1 ? "visible" : "hidden";
    const now = s > 0.6 ? Math.round(p) : -1; if (now !== at) { at = now; stages.forEach((el, i) => { el.classList.toggle("front", i === now); el.tabIndex = i === now ? 0 : -1; }); links.forEach((l, i) => (i === now ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current"))); const ink = now < 0 ? "#0d0e14" : DARK[products[now].slug]; root.style.setProperty("--ink", ink ?? "#fff"); root.style.setProperty("--on-ink", ink ? "#fff" : "#0d0e14"); if (now >= 0) { run.forEach((_, i) => roll(i, false)); roll(now, true, true); } }
  };

  let eased = 0; const through = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
  const frame = (time) => {
    lenis?.raf(time * 1000); const h = innerHeight;
    if (fly) { const s = (scrollY - wall.offsetTop) / h; if (s < N + 1.2) hang(time, Math.max(0, s)); else run.forEach((_, i) => roll(i, false)); }
    const pr = proof.getBoundingClientRect(); if (pr.top < h && pr.bottom > 0) { const p = through(proof) * 5.35, s = Math.floor(p), f = p - s, target = Math.min(5, s + clamp((f - 0.42) / 0.58)); eased += (target - eased) * 0.16; if (Math.abs(target - eased) > 1.5) eased = target; field.draw(clamp(eased, 0, 5), time, mx, my); says.forEach((t, i) => { const d = eased - i, o = clamp(1 - Math.abs(d) * 3.2); t.style.opacity = String(o); t.style.transform = `translateY(${-d * 70}px)`; t.style.visibility = o ? "visible" : "hidden"; }); }
    const rr = road.getBoundingClientRect(); if (rr.top < h && rr.bottom > 0) { if (!phone.matches) lamps.style.transform = `translateX(${-through(road) * (lamps.scrollWidth - innerWidth)}px)`; posts.forEach((l) => { const r = l.getBoundingClientRect(), on = phone.matches ? r.top < h * 0.72 : r.left < innerWidth * 0.64; if (l.classList.contains("next")) { if (on && !l.dataset.f) { l.dataset.f = "1"; l.classList.add("flick"); } } else l.classList.toggle("lit", on); }); }
    const sr = sign.getBoundingClientRect(); if (sr.top < h && sr.bottom > 0) { if (!held) { tx = 0.5 + Math.sin(time * 0.5) * 0.36; ty = 0.45; } lx += (tx - lx) * 0.09; ly += (ty - ly) * 0.09; lit.style.setProperty("--x", (lx * 100).toFixed(2) + "%"); lit.style.setProperty("--y", (ly * 100).toFixed(2) + "%"); sets.forEach((set) => set.forEach((l) => { const c = (l.offsetLeft + l.offsetWidth / 2) / sr.width, p = clamp(1 - Math.abs(c - lx) / 0.17); l.style.setProperty("--w", String(Math.round(500 + p * 330))); l.style.setProperty("--d", (98 + p * 14).toFixed(1)); })); }
  };
  gsap.ticker.add(frame); gsap.ticker.lagSmoothing(0);
  const next = $(".next"), mail = $(".next a"); for (const t of ["pointerenter", "focus"]) on(mail, t, () => next.classList.add("lit")); for (const t of ["pointerleave", "blur"]) on(mail, t, () => next.classList.remove("lit"));
  return () => { end(); gsap.ticker.remove(frame); };
}
