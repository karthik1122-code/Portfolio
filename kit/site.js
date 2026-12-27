import { NOTES, desk } from './desk.js'
const $ = (s) => document.querySelector(s), A = (s) => [...document.querySelectorAll(s)], c = (v) => Math.min(1, Math.max(0, v)), ez = (t) => t * t * (3 - 2 * t)
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, mouse = matchMedia('(hover:hover)').matches

// Hero: a loom. The designs come off it as cloth; scroll and you go in between the threads, and out the other side.
const sec = $('#top'), cv = $('#lm'), hx = $('#hx'), beh = $('.beh'), now = $('#now')
const ON = [['folded', 'Folded, a bakery'], ['tumble', 'Tumble, invoices that chase themselves'], ['fluentish', 'Fluentish, nine languages that fit'], ['keyhole', 'Keyhole, an estate agent'], ['flockline', 'Flockline, replies that sort themselves'], ['nightlamp', 'Nightlamp, alerts that let you sleep']]
const L = window.Cloth(cv, { tape: 'm/tape.webp', dpr: 2 })
if (L) {
  let W, V, small, cw, x0, Hp, S, Pk, F, pos = 0, last = 0, t0 = 0, vis = true, px = -999, py = -999, tx = -999, ty = -999, Kp = -9, rush = null, slow = 0, name = '', slowN = 0
  const fit = () => { L.size(); W = innerWidth; V = $('.loom .pin').clientHeight; small = W < 1100; const k = W / 1440; cw = small ? W - 24 : 1180 * k; x0 = (W - cw) / 2; const h = (cw * 682) / 1092; if (Hp) pos *= h / Hp; Hp = h; S = small ? 3 : 4.4 * k; Pk = S * 9; F = small ? V * 0.565 : Math.max(V * 0.445, 372 * k) }
  fit(); addEventListener('resize', fit)
  const at = (y) => Math.floor((pos + (F - y)) / Hp), who = (m) => (m === Kp ? null : ON[((m % 6) + 6) % 6])
  const loop = (t) => {
    if (vis && L.ok) {
      const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t
      if (!t0) { t0 = t; pos = calm ? Hp * 0.97 : Hp * 0.97 - (V + 60 - F) }
      const r = sec.getBoundingClientRect(), p = c(-r.top / (r.height - V)), a = c(p / 0.52), M = Math.exp(ez(a) * Math.log(small ? 11 : 17)), G = c((p - 0.5) / 0.4), rise = calm ? 1 : c((t - t0) / 2300), up = 1 - Math.pow(1 - rise, 3), f = V + 60 + (F - V - 60) * up
      if (rise < 1) pos = Hp * 0.97 - (f - F); else if (rush) { const k = c((t - rush.t) / rush.d); pos = rush.a + (rush.b - rush.a) * ez(k); if (k >= 1) { rush = null; slow = 9 } } else if (!calm) { slow = Math.max(0, slow - dt); pos += dt * (small ? 26 : (58 * W) / 1440) * (slow > 0 ? 0.08 : 1) * (1 - a) }
      px += (tx - px) * 0.14; py += (ty - py) * 0.14
      if (G < 1) L.draw({ T: calm ? 9 : t / 1000, S, M, Fo: [W / 2, V * 0.66], P: [px, py], C: [f, pos, pos / Pk], X: [x0, x0 + cw], N: 6, Hp, Kp, Pk, Sp: Math.floor(pos / Pk), G })
      hx.style.translate = `0 ${-ez(c(p / 0.3)) * V * 0.6}px`; cv.style.visibility = G >= 1 ? 'hidden' : 'visible'; beh.style.visibility = G > 0 ? 'visible' : 'hidden'; const mine = who(at(F + 150)) === null, off = p > 0.06 || mine; now.style.opacity = off ? 0 : 1; now.style.pointerEvents = off ? 'none' : ''
      const m = at(F + 150), w = who(m); if (now.dataset.m !== String(m)) { now.dataset.m = m; now.lastElementChild.previousElementSibling.textContent = w ? w[1] : name; now.href = w ? `work/${w[0]}/index.html` : '#start' }
      // a slow machine gets fewer dots, not fewer frames
      if (rise >= 1 && dt > 0.034 && L.dpr > 1 && ++slowN > 40) { slowN = -200; L.max = Math.max(1, L.dpr - 0.5); L.size() }
    }
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop); new IntersectionObserver((e) => { vis = e[0].isIntersecting }).observe(sec)
  // Weave whatever they type: it becomes the next length of cloth.
  const weave = (n) => {
    const k = document.createElement('canvas'), w = (k.width = 1092), h = (k.height = 682), x = k.getContext('2d'), seed = [...n].reduce((q, z) => q + z.charCodeAt(0), 0), [bg, ink, s1, s2] = [['#c9f24b', '#0a0a0b', '#ffffff', '#1f7a3a'], ['#ff5a3c', '#fff6ee', '#ffd23f', '#3b0716'], ['#1f3bff', '#ffffff', '#c9f24b', '#ff8fb0'], ['#0f3b2d', '#ffe9c9', '#ff8f6b', '#c9f24b'], ['#ffc2d4', '#3b0716', '#ff3b5c', '#ffffff']][seed % 5]
    x.fillStyle = bg; x.fillRect(0, 0, w, h); const band = (y) => { x.fillStyle = s1; x.fillRect(0, y, w, 20); x.fillStyle = s2; x.fillRect(0, y + 28, w, 8); for (let i = 0; i < w; i += 40) { x.fillStyle = i % 80 ? s1 : s2; x.beginPath(); x.moveTo(i, y + 74); x.lineTo(i + 20, y + 48); x.lineTo(i + 40, y + 74); x.fill() } }; band(26); x.save(); x.translate(0, h); x.scale(1, -1); band(26); x.restore()
    const gaps = [...n].flatMap((q, i) => (q === ' ' ? [i] : [])), cut = n.length > 9 && gaps.length ? gaps.reduce((a, b) => (Math.abs(b - n.length / 2) < Math.abs(a - n.length / 2) ? b : a)) : 0, lines = cut ? [n.slice(0, cut), n.slice(cut + 1)] : [n]; let s = lines.length > 1 ? 172 : 260
    x.fillStyle = ink; x.textAlign = 'center'; const set = () => { x.font = `700 ${s}px M`; x.letterSpacing = `${-s * 0.045}px` }; set(); const wide = Math.max(...lines.map((l) => x.measureText(l).width)); if (wide > w * 0.9) { s *= (w * 0.9) / wide; set() }
    lines.forEach((l, i) => x.fillText(l, w / 2, h * 0.43 + s * 0.35 + (i - (lines.length - 1) / 2) * s * 0.96)); L.put(1, k); name = n; Kp = Math.floor(pos / Hp) + 1; const end = (Kp + 1) * Hp - 2; if (calm) pos = end; else rush = { t: performance.now(), a: pos, b: end, d: 2600 }
    const say = $('#hs'), a = document.createElement('a'); a.href = '#start'; a.textContent = 'Make it real'; a.style.textDecoration = 'underline'; a.style.textUnderlineOffset = '.2em'; say.replaceChildren(`That’s ${n}, on the loom. `, a); $('#ei').value = `${n}: `
  }
  $('#nm').onsubmit = (e) => { e.preventDefault(); const v = $('#ni').value.trim().replace(/\s+/g, ' ').slice(0, 22); if (v) { weave(v); $('#ni').blur() } else $('#ni').focus() }
  // A link like /studio/?for=Rosa's+Bakery opens with that name already on the loom.
  const guest = (new URLSearchParams(location.search).get('for') || '').trim().slice(0, 22); if (guest) document.fonts.load('700 80px M').then(() => setTimeout(() => weave(guest), calm ? 0 : 2900))
  const pin = $('.loom .pin'); if (mouse) { pin.addEventListener('pointermove', (e) => { if (tx < -900) { px = e.clientX; py = e.clientY } tx = e.clientX; ty = e.clientY }, { passive: true }); pin.addEventListener('pointerleave', () => { tx = ty = px = py = -999 }) }
  cv.addEventListener('click', (e) => { if (e.clientX < x0 || e.clientX > x0 + cw || e.clientY < F) return; const w = who(at(e.clientY)); location.href = w ? `work/${w[0]}/index.html` : '#start' }); cv.style.cursor = 'pointer'
} else { beh.style.visibility = 'visible'; cv.style.background = 'url(m/tape.webp) 50% 0/cover' }

// Footer: the label inside the collar.
document.fonts.load('600 80px M').then(() => {
  const fc = $('#lf'), Z = window.Cloth(fc, { label: 1, dpr: 2 }); if (!Z) return
  const s = innerWidth < 1100, w = s ? 900 : 1500, h = s ? 760 : 640, k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'), ink = '#0d0d0f'
  x.fillStyle = '#f3f1ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#c9f24b'; x.fillRect(0, 0, w, s ? 40 : 34); x.fillRect(0, h - (s ? 40 : 34), w, s ? 40 : 34)
  // running stitches down both ends
  x.strokeStyle = '#1f7a3a'; x.lineWidth = 7; x.lineCap = 'round'; for (const X of [30, w - 30]) for (let y = 60; y < h - 60; y += 40) { x.beginPath(); x.moveTo(X, y); x.lineTo(X, y + 22); x.stroke() }
  const T = (t, z, X, Y, wt = 600, sp = -0.045) => { x.font = `${wt} ${z}px M`; x.letterSpacing = `${z * sp}px`; x.fillText(t, X, Y) }; x.fillStyle = ink; x.textAlign = 'center'
  T('Webloom', s ? 190 : 268, w / 2, s ? 270 : 318); T('Made by one person in Hyderabad, India', s ? 40 : 46, w / 2, s ? 346 : 402, 520, -0.035)
  // care signs
  const C = s ? [[w * 0.29, 480], [w * 0.71, 480], [w * 0.29, 628], [w * 0.71, 628]] : [0.14, 0.38, 0.62, 0.86].map((q) => [w * q, 492]), N = ['Fits every screen', 'Do not iron', 'Yours to keep', 'Care: $150 a month']; x.strokeStyle = ink; x.lineWidth = 6; x.lineJoin = 'round'
  C.forEach(([X, Y], i) => { x.save(); x.translate(X, Y - 26); x.beginPath(); if (i === 0) { x.rect(-40, -26, 56, 40); x.rect(24, -12, 22, 40); x.moveTo(-26, 26); x.lineTo(4, 26) } else if (i === 1) { x.moveTo(-42, 22); x.lineTo(42, 22); x.lineTo(32, -16); x.lineTo(-8, -16); x.moveTo(42, 22); x.moveTo(-42, 22); x.quadraticCurveTo(-36, -2, 34, -4); x.moveTo(-40, -30); x.lineTo(42, 34) } else if (i === 2) { x.arc(-22, 2, 17, 0, 7); x.moveTo(-5, 2); x.lineTo(44, 2); x.lineTo(44, 20); x.moveTo(28, 2); x.lineTo(28, 16) } else { x.moveTo(-42, -14); x.lineTo(-32, 28); x.lineTo(32, 28); x.lineTo(42, -14); x.moveTo(-40, -6); x.quadraticCurveTo(-28, 6, -14, -6); x.quadraticCurveTo(0, 6, 14, -6); x.quadraticCurveTo(28, 6, 40, -6) } x.stroke(); x.restore(); T(N[i], s ? 34 : 33, X, Y + 52, 540, -0.03) })
  Z.put(0, k); Z.ok = 1; let on = 0, mx = -999, my = -999, gx = -999, gy = -999; new IntersectionObserver((e) => { on = e[0].isIntersecting }).observe(fc); addEventListener('resize', () => Z.size())
  if (mouse) { const e = $('#start'); e.addEventListener('pointermove', (q) => { const r = fc.getBoundingClientRect(); if (gx < -900) { mx = q.clientX - r.left; my = q.clientY - r.top } gx = q.clientX - r.left; gy = q.clientY - r.top }, { passive: true }); e.addEventListener('pointerleave', () => { gx = gy = mx = my = -999 }) }
  const lp = (t) => { if (on) { mx += (gx - mx) * 0.12; my += (gy - my) * 0.12; const sm = innerWidth < 1100, bw = sm ? Z.W - 44 : (940 * innerWidth) / 1440, bh = (bw * h) / w; Z.draw({ T: calm ? 4 : t / 1000, S: sm ? 1.7 : (2.6 * innerWidth) / 1440, M: 1, P: [mx, my], Fo: [0, 0], B: [(Z.W - bw) / 2, (Z.H - bh) / 2, bw, bh] }) } requestAnimationFrame(lp) }; requestAnimationFrame(lp)
})

// Films: a phone gets the phone version. They load late and play only while you can see them.
const phone = innerWidth < 1100; A('video[data-l]').forEach((v) => { const f = phone ? v.dataset.m : v.dataset.l; v.dataset.f = f; v.poster = f + '.webp' }); const film = (v) => { if (!v.src) { v.src = v.dataset.f + '.mp4'; v.preload = 'auto' } }
const io = new IntersectionObserver((E) => E.forEach((e) => { const v = e.target; if (e.isIntersecting) { film(v); if (!calm) v.play().catch(() => {}) } else v.pause() }), { rootMargin: '120px' }); A('.wk video').forEach((v) => io.observe(v))
const jb = $('#jb'), pin = jb.querySelector('.pin'), views = A('#jb [data-view]'), steps = A('#jb [data-step]'); let js = -1, jin = false
const jobs = () => { const i = steps.findIndex((s) => s.classList.contains('on')); if (i < 0 || i === js) return; js = i; pin.style.setProperty('--bg', steps[i].dataset.c); views.forEach((v, k) => { const m = v.querySelector('video'); if (k === i && jin) { film(m); const at = () => { m.currentTime = m.dataset.ts * (phone ? 0.72 : 1) }; m.readyState ? at() : m.addEventListener('loadedmetadata', at, { once: true }); calm || m.play().catch(() => {}) } else m.pause() }) }
new IntersectionObserver((e) => { jin = e[0].isIntersecting; js = -1; if (jin) jobs(); else views.forEach((v) => v.querySelector('video').pause()) }).observe(jb); addEventListener('scroll', () => jin && requestAnimationFrame(jobs), { passive: true })

// Prices: each package builds itself while you look at it. Press a line to jump to that part.
A('[data-pack]').forEach((pk) => { const li = [...pk.querySelectorAll('.pl0 li')], parts = [...pk.querySelectorAll('[data-k]')]; let at = -1, tm = 0, held = false
  const show = (k) => { at = k; li.forEach((l, i) => { l.classList.toggle('on', i === k); l.classList.toggle('dn', i < k) }); parts.forEach((p) => { const i = +p.dataset.k, e = p.dataset.end; p.classList.toggle('sh', i <= k && !(e && k >= +e)); p.classList.toggle('hi', i === k && p.classList.contains('bx')) }) }
  const next = () => { clearTimeout(tm); if (held) return; if (at + 1 >= li.length) { li.forEach((l) => { l.classList.add('dn'); l.classList.remove('on') }); parts.forEach((p) => p.classList.remove('hi')); tm = setTimeout(() => { at = -1; next() }, 5200); return } show(at + 1); tm = setTimeout(next, at === 0 ? 2300 : 1750) }
  li.forEach((l, i) => { l.querySelector('button').onclick = () => { held = true; clearTimeout(tm); show(i) } })
  if (calm) { show(li.length - 1); li.forEach((l) => l.classList.add('dn')) } else new IntersectionObserver((e) => { clearTimeout(tm); if (e[0].isIntersecting) { held = false; if (at < 0) next(); else tm = setTimeout(next, 900) } }, { threshold: 0.45 }).observe(pk.querySelector('.sn')) })

// The automation door has one small workflow running behind it, and moves on to the next when it's finished.
{ const mc = $('#mini'); if (mc && window.Flow) { const F = window.Flow(mc), pick = [6, 3, 4, 9]; let on = 0, k = 0, t0 = 0; const go = (t) => { if (!on) return; if (!t0) t0 = t; const w = F.W[pick[k]], el = (t - t0) / 1000, dur = (w.len + 1.9) * 0.95; if (el > dur) { t0 = t; k = (k + 1) % pick.length } const small = innerWidth < 1100, z = Math.min(small ? 0.42 : 0.78, mc.clientWidth / (w.w + 260)), p = calm ? 9 : el / 0.95; w.off = 0; const was = w.per; F.draw({ x: w.x, y: w.y, s: z, k: 0.66, r: -0.3, ax: 0.5, ay: small ? 0.62 : 0.6 }, p * w.per / (w.len + 1.9), { only: pick[k], labels: small ? 0 : 1 }); w.per = was; requestAnimationFrame(go) }; new IntersectionObserver((e) => { const w = on; on = e[0].isIntersecting; if (on && !w) { F.size(); requestAnimationFrame(go) } }).observe(mc); addEventListener('resize', () => F.size()) } }

// A round "Open it" that follows the pointer over the work.
if (mouse) { const cur = $('#cur'); let x = 0, y = 0, u = 0, w = 0, run = 0; const go = () => { u += (x - u) * 0.2; w += (y - w) * 0.2; cur.style.translate = `${u}px ${w}px`; run = Math.abs(x - u) + Math.abs(y - w) > 0.2 ? requestAnimationFrame(go) : 0 }; const over = () => cur.classList.toggle('on', !!document.elementFromPoint(x, y)?.closest('[data-cur]')); addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; run || (run = requestAnimationFrame(go)); over() }, { passive: true }); addEventListener('scroll', over, { passive: true }) }

// Before and after.
const sf = $('#software'); { const box = sf.querySelector('.sfb'), pg = $('#sf-p'), wire = $('#sf-w'), done = $('#sf-f'), ln = $('#sf-l'); let on = 0, cur = 0, last = 0
  // The page comes down to the line, rolls through it, and leaves finished.
  const draw = (p) => { const H = box.clientHeight, L = box.clientWidth * (wire.naturalHeight / wire.naturalWidth || 2.5), mid = H * 0.5, a = Math.min(1, p / 0.14), b = c((p - 0.14) / 0.72), z = c((p - 0.86) / 0.1), y = -(L - H) * b, at = a < 1 ? mid * a * a * (3 - 2 * a) : mid + (H - mid) * z; pg.style.transform = `translateY(${y}px)`; done.style.clipPath = `inset(0 0 ${Math.max(0, L - (at - y))}px 0)`; ln.style.transform = `translateY(${at}px)`; ln.style.opacity = p > 0.965 ? 0 : 1; sf.classList.toggle('dn', p > 0.5) }
  const where = () => { const r = sf.getBoundingClientRect(); return c(-r.top / Math.max(1, r.height - innerHeight)) }, go = (t) => { if (!on) return; const w = where(), dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; cur += (w - cur) * (1 - 0.0006 ** dt); if (Math.abs(w - cur) < 0.0003) cur = w; draw(cur); requestAnimationFrame(go) }
  new IntersectionObserver((e) => { const w = on; on = e[0].isIntersecting; if (on && !w) { if (calm) { draw(0.5); return } last = performance.now(); requestAnimationFrame(go) } }, { rootMargin: '20% 0px' }).observe(sf); addEventListener('resize', () => draw(calm ? 0.5 : cur)); draw(0)
  const bs = A('.sfc button'); bs.forEach((e) => { e.onclick = () => { bs.forEach((x) => x.setAttribute('aria-pressed', String(x === e))); sf.style.setProperty('--sc', e.dataset.c); A('.sf .pnt').forEach((x) => x.classList.toggle('on', x.dataset.p === e.dataset.w)); [[wire, 'a'], [done, 'b']].forEach(([i, k]) => { i.previousElementSibling.srcset = `m/wp_${e.dataset.w}_${k}.webp`; i.src = `m/w_${e.dataset.w}_${k}.webp` }); $('#sf-a').href = e.dataset.u } }); wire.onload = () => draw(calm ? 0.5 : cur) }

// The wall of landing pages slides as you pass it.
{ const wl = $('#wl'), cs = A('.wl .co'); const f = () => { const r = wl.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; const q = (innerHeight - r.top) / (innerHeight + r.height) - 0.5; cs.forEach((c) => c.style.setProperty('--q', (q * (innerWidth < 1100 ? 0.5 : innerWidth / 1440)).toFixed(4))) }; if (!calm) addEventListener('scroll', () => requestAnimationFrame(f), { passive: true }); f() }

// The bakery.
const D = desk(NOTES), lg = $('#lg'), nt = $('#nt'); D.lines.forEach((l) => { const p = document.createElement('p'); p.textContent = l; nt.append(p) }); const P = [...nt.querySelectorAll('p')]
const say = (k, t, s) => { const m = document.createElement('div'); m.className = 'm ' + k; m.textContent = t; if (s) { const x = document.createElement('small'); x.textContent = s; m.append(x) } lg.append(m); lg.scrollTop = lg.scrollHeight }
const ask = (q) => { const r = D.ask(q); say('y', q); setTimeout(() => { P.forEach((p) => p.classList.remove('on')); if (r.kind === 'answer') { say('a', r.text); const p = P[r.line]; p.classList.add('on'); nt.scrollTo({ top: p.offsetTop - nt.clientHeight / 2, behavior: calm ? 'auto' : 'smooth' }) } else if (r.kind === 'owner') say('p', 'I’m passing this to the owner now, with what you’ve told me.', r.why); else say('p', 'I don’t know that one, so I’ve asked the owner.', 'It isn’t in the notes.') }, calm ? 0 : 420) }
say('a', 'Hello, Marigold Bakery. What can I get you?')
for (const q of ['How much is a cake for 12?', 'Are you open Monday?', 'My son has a nut allergy', 'Do you make sushi?', 'I was charged twice']) { const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = () => ask(q); $('#tr').append(b) }
// It starts by itself, so you can see it work before you touch it.
{ let own = false; $('#try').addEventListener('pointerdown', () => { own = true }); new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); [['How much is a cake for 12?', 700], ['My son has a nut allergy', 3400]].forEach(([q, t]) => setTimeout(() => own || ask(q), calm ? 0 : t)) }, { threshold: 0.6 }).observe(lg) }
$('#fm').onsubmit = (e) => { e.preventDefault(); const v = $('#iq').value.trim(); if (v) { ask(v.slice(0, 200)); $('#iq').value = '' } }

// Nothing you type is sent by this page: it opens your own mail app with the message in it.
$('#em').onsubmit = (e) => {
  e.preventDefault()
  const v = $('#ei').value.trim(), n = $('#en'), to = 'hello.getwebloom@gmail.com'
  if (!v) { $('#ei').focus(); return }
  location.href = `mailto:${to}?subject=${encodeURIComponent('The slowest thing in my business')}&body=${encodeURIComponent(v)}`
  const a = document.createElement('a'); a.href = 'mailto:' + to; a.textContent = to; a.style.textDecoration = 'underline'
  n.replaceChildren('Your email should be open now. If not, write to ', a, '.')
}
