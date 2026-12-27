// The two side pages: one shop in twelve styles, and eighteen small jobs with the fifty questions.
import { NOTES, desk } from './desk.js'
import { QUESTIONS, FIRST_MISSES } from './questions.js'
const $ = (s) => document.querySelector(s), A = (s) => [...document.querySelectorAll(s)], c = (v) => Math.min(1, Math.max(0, v)), ez = (t) => t * t * (3 - 2 * t), calm = matchMedia('(prefers-reduced-motion:reduce)').matches
if ($('#lk')) {
// Twelve looks: each one uncovers the next as you scroll, in a different way.
const lk = $('#lk'), LY = A('#lk .ly'), dots = [...$('#ld').children]; let ln = -1
const cuts = [(v) => ['inset(0 0 0 ' + (1 - v) * 100 + '%)'], (v) => [`circle(${v * 118}% at 58% 62%)`], (v) => [, `linear-gradient(90deg,#000 ${v * 100}%,#0000 0) 0 0/8.4% 100%`], (v) => ['inset(' + (1 - v) * 100 + '% 0 0 0)'], (v) => [`polygon(0 0,${v * 200}% 0,${v * 200 - 100}% 100%,0 100%)`], (v) => [, `linear-gradient(#000 ${v * 100}%,#0000 0) 0 0/100% 12.6%`]]
const looks = () => { const r = lk.getBoundingClientRect(), H = innerHeight; if (r.top > H || r.bottom < 0) return; const n = LY.length, f = c(-r.top / (r.height - H)) * (n - 1), at = Math.min(n - 1, Math.floor(f + 0.5)); LY.forEach((l, i) => { if (!i) return; const v = ez(c((f - (i - 1) - 0.32) / 0.68)), [cp, mk] = cuts[(i - 1) % cuts.length](v); l.style.visibility = v <= 0 || (i < n - 1 && f > i + 1) ? 'hidden' : 'visible'; l.style.clipPath = cp && v < 1 ? cp : 'none'; l.style.webkitMask = l.style.mask = mk && v < 1 ? mk : 'none' }); if (at !== ln) { ln = at; $('#ln').textContent = LY[at].dataset.n; $('#lw').textContent = LY[at].dataset.w; dots.forEach((d, k) => d.classList.toggle('on', k === at)) } }
// The wall: columns pass each other, and nothing moves while you can't see it.
const mv = $('#mv'), mc = A('#mv .mc'); new IntersectionObserver((e) => mv.classList.toggle('go', e[0].isIntersecting && !calm)).observe(mv)
const wall = () => { const r = mv.getBoundingClientRect(), H = innerHeight; if (r.top > H || r.bottom < 0) return; const p = (H - r.top) / (r.height + H) - 0.5; mc.forEach((m) => m.style.setProperty('--y', (p * m.dataset.s * H * 1.15).toFixed(1))) }
addEventListener('scroll', () => requestAnimationFrame(() => { looks(); wall() }), { passive: true }); addEventListener('resize', () => { looks(); wall() }); looks(); wall()

}
if ($('#sq')) {
const D = desk(NOTES)
// The fifty questions, asked for real when the page loads.
const sq = $('#sq'), sg = [...$('#sg').children], res = QUESTIONS.map(([q, w]) => { const r = D.ask(q); return { q, ok: r.kind === 'answer' ? r.line === w : r.kind === w, to: r.kind === 'answer' ? r.text : r.kind === 'owner' ? 'It goes to the owner.' : 'It says it doesn’t know.' } })
sg[1].textContent = `After fixing it, ${res.filter((r) => r.ok).length}`; let first = true
const paint = () => [...sq.children].forEach((b, i) => b.classList.toggle('x0', first ? FIRST_MISSES.includes(i) : !res[i].ok))
res.forEach((r, i) => { const b = document.createElement('button'); b.style.setProperty('--n', i); b.setAttribute('aria-label', r.q); b.onpointerenter = b.onfocus = b.onclick = () => { $('#qn').textContent = r.q + ' ' + (first && FIRST_MISSES.includes(i) ? 'It got this wrong the first time.' : r.to) }; sq.append(b) }); paint()
sg.forEach((b, k) => { b.onclick = () => { first = k === 0; sg.forEach((x) => x.classList.toggle('on', x === b)); paint() } })
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { $('#ts').classList.add('go'); o.disconnect() } }, { rootMargin: '0px 0px -20% 0px' }).observe(sq)

}
