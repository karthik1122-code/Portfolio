import gsap from "gsap";
import Lenis from "lenis";
import { old, products, servers } from "../products";
import { dots } from "./dots";
import { street } from "./street";

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = (t) => t * t * (3 - 2 * t), silk = (t) => t * t * t * (t * (t * 6 - 15) + 10);
/** Eases a towards b by the time that passed, so it feels the same on a 60 Hz screen and a 120 Hz one. */
const damp = (a, b, rate, dt) => b + (a - b) * Math.exp(-rate * dt);
// Ink for the bar and the index, which sit on whatever colour is in front.
const DARK = { nanoscope: "#2b0513", footnote: "#0d3325", evalkit: "#0d1b4a", dogear: "#161613" };

/** Everything that moves on the home page. One scroll position and one clock drive all of it. */
export function boot(root) {
  const $ = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)], stop = new AbortController(), on = (t, e, f, o = {}) => t.addEventListener(e, f, { signal: stop.signal, ...o });
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches, phone = matchMedia("(max-width: 760px)"), fine = matchMedia("(hover: hover) and (pointer: fine)").matches, watch = [], timers = [];
  const see = (f, o) => { const w = new IntersectionObserver(f, o); watch.push(w); return w; };
  const wall = $(".wall"), room = $(".room"), cards = all(".prod"), stages = all(".slab"), fields = all(".fields i"), heads = all(".prod header"), links = all(".index a"), index = $(".index"), bar = $(".bar"), nav = all(".bar nav a").filter((a) => a.getAttribute("href").startsWith("#")), intro = $(".open"), N = cards.length;

  // Every slab is a screen. It holds a few seconds of its film, which start on the frame its poster shows. The one facing you plays, and so do the ones going past in the opening.
  const films = stages.map((el) => el.querySelector("video")), run = films.map(() => false), rest = []; let warm = false;
  const roll = (i, go, top) => { if (run[i] === go) return; run[i] = go; const v = films[i], back = () => { if (v.currentTime > 0.05) v.currentTime = 0; }; clearTimeout(rest[i]); if (go) { if (top) back(); v.play().catch(() => { if (v.paused) run[i] = false; }); } else { v.pause(); rest[i] = setTimeout(back, 900); } };
  // The film facing you loads first. Its neighbours wait until it can play to the end.
  const fetchNear = (i) => { const go = () => [i + 1, i - 1].forEach((k) => { const v = films[k]; if (warm && v && v.preload !== "auto") v.preload = "auto"; }); if (films[i].readyState > 3) go(); else on(films[i], "canplaythrough", go, { once: true }); };
  on(document, "click", (e) => { const a = e.target.closest?.('a[href^="/work/"]'); if (!a) return; const i = products.findIndex((p) => a.pathname === `/work/${p.slug}/`); if (i >= 0 && !films[i].paused) try { sessionStorage.setItem("film", ((p, t) => p.slug + " " + (p.cut[0] + ((p.cut[2] - p.cut[0] + t) % (p.cut[1] - p.cut[0]))))(products[i], films[i].currentTime)); } catch { /* storage blocked */ } }, { capture: true });
  let at0 = 0, wallH = 0, letters = []; const spot = { proof: { top: 0, h: 1 }, road: { top: 0, h: 1 }, skills: { top: 0, h: 1 }, sign: { top: 0, h: 1 } };
  let fly = false, lenis = null, pw = 1000, ph = 600, mid = 380, gone = false;
  const lay = () => {
    const can = !still && innerWidth >= 1000 && innerHeight >= 620; if (can !== fly) { fly = can; root.classList.toggle("fly", fly); if (!fly) { stages.forEach((s) => { s.style.transform = s.style.visibility = ""; s.tabIndex = 0; s.classList.remove("front"); }); root.style.removeProperty("--ink"); root.style.removeProperty("--on-ink"); heads.forEach((h) => { h.style.cssText = ""; h.inert = false; }); intro.style.cssText = ""; intro.inert = false; } }
    if (fly) { const free = innerHeight - 280; pw = Math.min(innerWidth * 0.68, (free * 16) / 9); ph = (pw * 9) / 16; mid = 72 + free / 2; } if (!fly) return; root.style.setProperty("--long", (N + 1.35) * 100 + "svh"); room.style.setProperty("--pw", pw + "px"); room.style.setProperty("--ph", ph + "px"); room.style.setProperty("--cy", mid + "px");
  };
  lay();
  // Where things are on the page. Read when the layout changes, never while it moves.
  const measure = () => { for (const k in spot) { const q = $("." + k).getBoundingClientRect(); spot[k] = { top: q.top + scrollY, h: q.height }; } at0 = wall.offsetTop; wallH = wall.offsetHeight; const [first] = all(".big"), w = first.offsetWidth; letters = [...first.querySelectorAll("i")].map((l) => (l.offsetLeft + l.offsetWidth / 2) / w); };
  const sized = new ResizeObserver(measure); sized.observe(document.body); watch.push(sized); measure();
  const clocks = all(".clock"), tick = () => { const t = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" }).format(new Date()); clocks.forEach((c) => { c.textContent = "Hyderabad " + t; }); }; tick(); timers.push(setInterval(tick, 15000));
  on($("#copy"), "click", async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText("upparikarthik505@gmail.com"); b.textContent = "Copied"; } catch { b.textContent = "Couldn’t copy"; } setTimeout(() => { b.textContent = "Copy the address"; }, 1800); });

  // Links. A project on the wall has no place of its own in the page, so its scroll position is worked out.
  if (!still) lenis = new Lenis({ lerp: 0.11 });
  const place = (id) => { if (id === "top" || id === "work") return 0; const i = cards.findIndex((c) => c.id === id); if (fly && i >= 0) return at0 + innerHeight * (1 + i); const el = document.getElementById(id); return el ? el.getBoundingClientRect().top + scrollY - (i >= 0 ? 70 : 0) : null; };
  const go = (id, quick = false) => { const y = place(old[id] ?? id); if (y === null) return false; if (lenis) lenis.scrollTo(y, { immediate: quick, duration: 1.5, easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2) }); else scrollTo(0, y); return true; };
  on(document, "click", (e) => { const a = e.target.closest?.('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey) return; const id = a.getAttribute("href").slice(1); if (go(id)) { e.preventDefault(); history.replaceState(null, "", id === "top" ? location.pathname : "#" + id); const el = cards.find((c) => c.id === id)?.querySelector("header") ?? document.getElementById(id); if (el) { el.tabIndex = -1; setTimeout(() => el.focus({ preventScroll: true }), fly ? 1000 : 0); } } });
  const said = { projects: "signoff", work: "work", about: "experience", method: "footnote", play: "footnote", lab: "signoff", labs: "signoff", studies: "signoff", ...old }, path = location.pathname.split("/").filter(Boolean).pop(), first = location.hash.slice(1) || path; if (first) requestAnimationFrame(() => go(said[first] ?? first, true));
  on(window, "hashchange", () => go(said[location.hash.slice(1)] ?? location.hash.slice(1)));

  let was = 0, down = false;
  const track = () => { const y = scrollY; root.classList.toggle("below", y > at0 + wallH - 80); if (Math.abs(y - was) > 8) { down = y > was && y > at0 + wallH - innerHeight; was = y; } bar.classList.toggle("away", down); bar.classList.toggle("solid", y > innerHeight * 0.3 && !(fly && y < wallH - innerHeight)); nav.forEach((n) => { const t = n.hash === "#signoff" ? wall : document.querySelector(n.hash), r = t.getBoundingClientRect(); if (r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5) n.setAttribute("aria-current", "true"); else n.removeAttribute("aria-current"); }); };
  on(window, "scroll", track, { passive: true }); track();
  const end = () => { gone = true; stop.abort(); watch.forEach((w) => w.disconnect()); timers.forEach(clearInterval); lenis?.destroy(); };
  if (still) return end;
  const ready = () => { warm = !/** @type {any} */ (navigator).connection?.saveData; }; if (document.readyState === "complete") ready(); else on(window, "load", ready);
  // Two of the products run on free servers that sleep. Knock now, and they are up by the time someone clicks through.
  if (/\.vercel\.app$/.test(location.hostname)) timers.push(setTimeout(() => { try { if (sessionStorage.getItem("knock")) return; sessionStorage.setItem("knock", "1"); } catch { /* storage blocked */ } for (const u of servers) fetch(u, { mode: "no-cors", cache: "no-store" }).catch(() => {}); }, 2500)); 
  const near = see((list) => list.forEach((e) => { if (!fly) roll(stages.indexOf(e.target), e.isIntersecting); }), { threshold: 0.6 }); stages.forEach((el) => near.observe(el));

  // Headlines rise word by word.
  const rise = see((list) => list.forEach((e) => { if (!e.isIntersecting) return; rise.unobserve(e.target); gsap.to(e.target.querySelectorAll(".rw-i"), { yPercent: 0, duration: 1, stagger: 0.045, ease: "expo.out" }); }), { threshold: 0.3 });
  all("h1, .road h2, .skills h2, .end h2").forEach((h) => { [...h.childNodes].forEach((node) => { if (node.nodeType === 1 && node.classList.contains("sr")) return; const words = (t) => t.split(" ").flatMap((w, i, a) => { const gap = i < a.length - 1 ? [" "] : []; if (!w) return gap; const o = document.createElement("span"), n = document.createElement("span"); o.className = "rw"; n.className = "rw-i"; n.textContent = w; o.append(n); return [o, ...gap]; }); if (node.nodeType === 3) node.replaceWith(...words(node.textContent)); else node.replaceChildren(...words(node.textContent)); }); gsap.set(h.querySelectorAll(".rw-i"), { yPercent: 112 }); rise.observe(h); });

  // Drag the wall sideways, or press a screen at the side to go to it.
  let grab = null;
  on(room, "pointerdown", (e) => { if (!fly || e.button || e.target.closest("header a,.open a,.index a,button")) return; e.preventDefault(); grab = { x: e.clientX, y: scrollY, to: scrollY, far: false, on: e.target.closest(".slab") }; });
  on(window, "pointermove", (e) => { if (!grab) return; const d = e.clientX - grab.x; if (Math.abs(d) > 6) { grab.far = true; document.body.classList.add("dragging"); } if (grab.far) { grab.to = grab.y - d * 1.8; lenis.scrollTo(grab.to, { lerp: 0.18 }); } });
  on(window, "pointerup", () => { if (grab && !grab.far && grab.on) { const el = grab.on; if (el.classList.contains("front")) location.href = el.href; else go(cards[stages.indexOf(el)].id); } if (grab?.far) { const s = clamp(Math.round((grab.to - at0) / innerHeight), 0, N); lenis.scrollTo(at0 + s * innerHeight, { duration: 0.9 }); } grab = null; document.body.classList.remove("dragging"); });
  on(room, "click", (e) => { if (fly && e.detail && e.target.closest(".slab") && !e.metaKey && !e.ctrlKey) e.preventDefault(); });
  // Stop between two projects and the ring settles on the nearer one.
  let settle; const calm = () => { clearTimeout(settle); if (!fly) return; settle = setTimeout(() => { const s = (scrollY - at0) / innerHeight, to = Math.round(s); if (!lenis || s < 0.06 || s > N + 0.35 || Math.abs(s - to) < 0.003) return; if (grab || lenis.isScrolling) return calm(); lenis.scrollTo(at0 + Math.min(N, to) * innerHeight, { duration: 0.85, easing: (t) => 1 - (1 - t) ** 3 }); }, 170); }; on(window, "scroll", calm, { passive: true });
  // Over the cover that faces you, the cursor carries a label.
  if (fine) { const tip = $(".peek"), x = gsap.quickTo(tip, "x", { duration: 0.35, ease: "power3" }), y = gsap.quickTo(tip, "y", { duration: 0.35, ease: "power3" }); on(room, "pointermove", (e) => { const over = fly && !grab?.far && !!e.target.closest(".front"); if (over && !tip.classList.contains("on")) gsap.set(tip, { x: e.clientX, y: e.clientY }); tip.classList.toggle("on", over); x(e.clientX); y(e.clientY); }); on(room, "pointerleave", () => tip.classList.remove("on")); }
  on(window, "keydown", (e) => { if (!fly || !/^Arrow(Left|Right)$/.test(e.key) || e.target.closest("input,dialog,.opts") || scrollY > wallH) return; const s = clamp(Math.round((scrollY - at0) / innerHeight) + (e.key === "ArrowRight" ? 1 : -1), 0, N); lenis.scrollTo(at0 + s * innerHeight, { duration: 1.1 }); });

  // The name at the end: dark until the cursor's light finds it. Letters near the light get heavier.
  const sign = $(".sign"), lit = $(".lit"), sets = all(".big").map((b) => [...b.querySelectorAll("i")]); gsap.set(sets.flat(), { yPercent: 115, "--w": 500, "--d": 100 });
  const up = see(([e]) => { if (!e.isIntersecting) return; up.disconnect(); sets.forEach((s) => gsap.to(s, { yPercent: 0, duration: 1.2, stagger: 0.035, ease: "expo.out" })); }, { threshold: 0.25 }); up.observe(sign);
  let lx = 0.5, ly = 0.5, tx = 0.5, ty = 0.5, held = false; const weights = []; if (fine) { on($(".end"), "pointermove", (e) => { const r = sign.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; held = true; }); on($(".end"), "pointerleave", () => { held = false; }); }

  const field = dots($("#dots")), says = all(".says p"), proof = $(".proof"), road = $(".road"), stops = all(".stops li"), sky = $(".road h2"), town = street($("#street"), stops.length); let asked = false, mx = -999, my = -999, ex = 0.5, ey = 0.44, gx = 0.5, gy = 0.44; town.lay(); document.fonts.ready.then(() => field.lay());
  let w = innerWidth, redraw; on(window, "resize", () => { lay(); if (innerWidth !== w || !phone.matches) { w = innerWidth; clearTimeout(redraw); redraw = setTimeout(() => { field.lay(); town.lay(); }, 120); } });
  // A computer that wakes from sleep can hand back empty canvases.
  on($("#street"), "contextrestored", () => town.lay()); on($("#dots"), "contextrestored", () => field.lay()); on(proof, "pointermove", (e) => { mx = e.clientX; my = e.clientY; }); on(proof, "pointerleave", () => { mx = my = -999; }); if (fine) on(room, "pointermove", (e) => { gx = 0.5 + (e.clientX / innerWidth - 0.5) * 0.16; gy = 0.44 + (e.clientY / innerHeight - 0.5) * 0.12; });
  const show = { in: 0 }; gsap.to(show, { in: 1, duration: 2.2, ease: "expo.out", delay: 0.1 }); let at = -2, seen = "";
  const step = 38 * Math.PI / 180;

  /** Eight slabs on the inside of a ring. s is the scroll: 0 stands back and sees them all, 1 faces the first. The slab in front pours its colour over the page. */
  const hang = (time, s, dt) => {
    const n = Math.min(N - 1, Math.max(0, s - 1)), f = n - Math.floor(n), base = Math.floor(n), slide = f * 0.1 + silk(clamp((f - 0.1) / 0.8)) * 0.9, pour = silk(clamp((f - 0.16) / 0.6)), p = base + slide, out = 1 - smooth(clamp(s / 0.82)), leave = clamp((s - N - 0.1) / 0.7), turn = p + out * (time * 0.16 - 0.5) + (1 - show.in) * 2.4;
    const R = (pw / 2 + 24) / Math.tan(step / 2); ex = damp(ex, gx, 3.7, dt); ey = damp(ey, gy, 3.7, dt); const eye = `${(ex * 100).toFixed(2)}% ${(ey * 100).toFixed(2)}%`; if (eye !== seen) { seen = eye; room.style.perspectiveOrigin = eye; }
    // From far away the ring sits in the space above the headline and is as large as that space allows.
    const fit = Math.min(0.8, (innerHeight * 0.4) / ph, (innerWidth * 0.5) / pw), top = 68 + (innerHeight - 68 - intro.offsetHeight) / 2, oy = innerHeight * 0.44, far = out * 1700 * (1 / fit - 1) + (1 - show.in) * 3200, lift = out * ((top - oy) / fit + oy - mid);
    stages.forEach((el, i) => {
      let d = (((i - turn) % N) + N) % N; if (d > N / 2) d -= N; const a = d * step, deg = Math.abs(a); if (deg > 1.62) { el.style.visibility = "hidden"; return; } el.style.visibility = "visible"; const x = R * Math.sin(a), z = R * (1 - Math.cos(a)) - far, flat = out < 0.001 && Math.abs(d) < 0.001;
      el.style.transform = flat ? "none" : `translate3d(${x.toFixed(2)}px,${(lift + (out ? Math.sin(time * 0.7 + i * 1.7) * 9 * out : 0)).toFixed(2)}px,${z.toFixed(2)}px) rotateY(${(-a * 57.2958).toFixed(3)}deg)`;
      if (at < 0) roll(i, !!warm && Math.abs(d) < 1.45);
    });
    // The next colour opens from the side it arrives on.
    fields.forEach((el, i) => { const t = i < base || (i === 0 && base === 0) ? (i === 0 ? smooth(clamp((s - 0.34) / 0.5)) : 1) : i === base ? 1 : i === base + 1 ? pour : 0, shown = t > 0 && i >= base; el.style.visibility = shown ? "visible" : "hidden"; if (shown) { el.style.clipPath = t >= 1 ? "none" : `circle(${(t * 128).toFixed(2)}% at ${i === 0 ? 50 : (100 - t * 50).toFixed(1)}% 44%)`; } });
    heads.forEach((h, i) => { const d = i - p, o = clamp(1 - Math.abs(d) * 3.4) * clamp((s - 0.62) / 0.26); h.style.opacity = o.toFixed(3); h.style.visibility = o > 0.01 ? "visible" : "hidden"; h.style.transform = `translateX(${(d * 120).toFixed(1)}px)`; });
    intro.style.opacity = String(clamp(1 - s * 2.6)); intro.style.transform = `translateY(${-s * 90}px)`; intro.style.visibility = s < 0.4 ? "visible" : "hidden"; index.style.opacity = String(clamp((s - 0.6) / 0.3) * (1 - leave)); index.style.visibility = s > 0.6 && leave < 1 ? "visible" : "hidden";
    const now = s > 0.6 ? Math.round(p) : -1; if (now !== at) { at = now; stages.forEach((el, i) => { el.classList.toggle("front", i === now); el.tabIndex = i === now ? 0 : -1; }); links.forEach((l, i) => (i === now ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current"))); const ink = now < 0 ? "#0d0e14" : DARK[products[now].slug]; root.style.setProperty("--ink", ink ?? "#fff"); root.style.setProperty("--on-ink", ink ? "#fff" : "#0d0e14"); if (now >= 0) { run.forEach((_, i) => roll(i, false)); roll(now, true, true); fetchNear(now); } }
  };

  let eased = 0, stage = -1, morning = false; const says_ = says.map(() => "");
  const frame = (time, ms) => {
    lenis?.raf(time * 1000); const h = innerHeight, y = scrollY, dt = Math.min(0.1, (ms || 16) / 1000);
    if (fly) { const s = (y - at0) / h; if (s < N + 1.2) hang(time, Math.max(0, s), dt); else run.forEach((_, i) => roll(i, false)); }
    const near = (b) => b.top - y < h && b.top + b.h - y > 0, through = (b) => clamp((y - b.top) / (b.h - h));
    if (near(spot.proof)) {
      const p = through(spot.proof) * 5.35, s = Math.floor(p), f = p - s, target = Math.min(5, s + clamp((f - 0.42) / 0.58)); eased = Math.abs(target - eased) > 1.5 ? target : damp(eased, target, 10.5, dt); field.draw(clamp(eased, 0, 5), time, mx, my);
      says.forEach((t, i) => { const d = eased - i, o = clamp(1 - Math.abs(d) * 3.2), css = `opacity:${o.toFixed(3)};transform:translateY(${(-d * 70).toFixed(1)}px);visibility:${o ? "visible" : "hidden"}`; if (css !== says_[i]) { says_[i] = css; t.style.cssText = css; } });
      const now = y > spot.proof.top - 40 ? Math.round(eased) : 0; if (now !== stage) { stage = now; root.classList.toggle("lightroom", now === 1); }
    } else if (stage > 0) { stage = -1; root.classList.remove("lightroom"); }
    // The bar changes to dark ink where the page is light.
    const day = y > spot.skills.top - 40 && y < spot.skills.top + spot.skills.h - 40; if (day !== morning) { morning = day; root.classList.toggle("morning", day); }
    if (near(spot.road)) {
      const now = town.draw(through(spot.road), time, dt, asked);
      if (now) { sky.style.transform = `translate3d(${(-Math.max(0, now.pos - innerWidth * 0.14) * 0.9).toFixed(1)}px,0,0)`; stops.forEach((l, i) => { const x = now.x[i], seen = x > -900 && x < innerWidth + 60; l.style.visibility = seen ? "visible" : "hidden"; if (!seen) return; l.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`; l.style.setProperty("--on", now.lit[i].toFixed(3)); }); }
    }
    if (near(spot.sign)) {
      if (!held) { tx = 0.5 + Math.sin(time * 0.5) * 0.36; ty = 0.45; } lx = damp(lx, tx, 5.7, dt); ly = damp(ly, ty, 5.7, dt); lit.style.setProperty("--x", (lx * 100).toFixed(2) + "%"); lit.style.setProperty("--y", (ly * 100).toFixed(2) + "%");
      // A letter's shape is only set again when it has changed enough to see.
      letters.forEach((c, n) => { const p = clamp(1 - Math.abs(c - lx) / 0.17), w = Math.round((500 + p * 330) / 6) * 6; if (weights[n] === w) return; weights[n] = w; sets.forEach((set) => { set[n].style.setProperty("--w", String(w)); set[n].style.setProperty("--d", (98 + p * 14).toFixed(1)); }); });
    }
  };
  gsap.config({ nullTargetWarn: false }); gsap.ticker.add(frame); gsap.ticker.lagSmoothing(0);
  // Point at a skill: it takes its project's colours, and that project's film comes to the cursor.
  if (fine) {
    const box = $(".peep"), v = box.querySelector("video"), says = box.querySelector("p"), px = gsap.quickTo(box, "x", { duration: 0.5, ease: "power3" }), py = gsap.quickTo(box, "y", { duration: 0.5, ease: "power3" }), tilt = gsap.quickTo(box, "rotation", { duration: 0.6, ease: "power3" }); let lastX = 0, now = "", flat;
    // Beside the cursor, never over the words being pointed at.
    const put = (e, row, jump) => { const x = e.clientX + (e.clientX > innerWidth * 0.62 ? -240 : 240), q = row.getBoundingClientRect(), y = q.bottom + 250 > innerHeight ? q.top - 138 : q.bottom + 138; if (jump) gsap.set(box, { x, y, rotation: 0 }); px(x); py(y); tilt(clamp((e.clientX - lastX) * 0.45, -8, 8)); lastX = e.clientX; clearTimeout(flat); flat = setTimeout(() => tilt(0), 90); };
    all(".skills dd a").forEach((a) => { on(a, "pointerenter", (e) => { const p = a.dataset.p, was = box.classList.contains("on"); says.textContent = a.dataset.uses.split(" ").map((u) => products.find((x) => x.slug === u).name).join(", "); if (now !== p) { now = p; v.poster = `/films/small/${p}.webp`; v.src = `/films/small/${p}.mp4`; } put(e, a, !was); box.classList.add("on"); v.play().catch(() => {}); }); on(a, "pointermove", (e) => put(e, a)); on(a, "pointerleave", () => { box.classList.remove("on"); v.pause(); }); });
  }
  const lines = see((list) => list.forEach((e) => { if (!e.isIntersecting) return; lines.unobserve(e.target); gsap.to(e.target.querySelectorAll("b"), { yPercent: 0, duration: 0.95, stagger: 0.05, ease: "expo.out", clearProps: "transform" }); gsap.to(e.target.querySelectorAll(".mark"), { scale: 1, duration: 0.7, delay: 0.3, stagger: 0.025, ease: "back.out(2)", clearProps: "transform" }); e.target.classList.add("in"); }), { threshold: 0.25 }); all(".skills dl>div").forEach((d) => { gsap.set(d.querySelectorAll("b"), { yPercent: 115 }); gsap.set(d.querySelectorAll(".mark"), { scale: 0 }); lines.observe(d); });
  const mail = $(".next a"); for (const t of ["pointerenter", "focus"]) on(mail, t, () => { asked = true; mail.previousElementSibling.textContent = "That’s better."; }); for (const t of ["pointerleave", "blur"]) on(mail, t, () => { asked = false; mail.previousElementSibling.textContent = "This one’s still off."; });
  return () => { end(); gsap.ticker.remove(frame); };
}
