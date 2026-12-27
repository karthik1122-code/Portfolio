// A project's detail page: the film follows the list, so each thing you'd get plays while you read about it.
(() => {
  const $ = (s) => document.querySelector(s), A = (s) => [...document.querySelectorAll(s)], c = (v) => Math.min(1, Math.max(0, v)), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = innerWidth < 1100, F = small ? 0.72 : 1
  A('video').forEach((v) => { const f = small && v.dataset.m ? v.dataset.m : v.dataset.l; v.poster = f + '.webp'; v.dataset.f = f })
  const load = (v) => { if (!v.src) { v.src = v.dataset.f + '.mp4'; v.preload = 'auto' } }
  const io = new IntersectionObserver((E) => E.forEach((e) => { const v = e.target; if (!e.isIntersecting) return v.pause(); load(v); calm || v.play().catch(() => {}) }), { rootMargin: '200px' }); A('video').forEach((v) => { if (v.offsetParent || v.id) io.observe(v) })
  // the name always fills the width
  const fit = () => A('.top .nm,.nx b').forEach((n) => { n.style.fontSize = '100px'; const w = n.getBoundingClientRect().width, p = small ? 30 : innerWidth * 0.056; n.style.fontSize = Math.min((100 * (innerWidth - p)) / w, innerHeight * (small ? 0.4 : 0.62)) + 'px' }); document.fonts.ready.then(fit); addEventListener('resize', fit)
  const v = $('#v1'), rw = $('#rw'), R = [...rw.querySelectorAll('article')], K = A('.tk i'), film = $('.film'); let cur = -1, seg = [0, 1]
  const go = () => {
    const H = innerHeight, line = small ? H * 0.66 : H * 0.5, r = rw.getBoundingClientRect(); const gg = rw.parentElement.getBoundingClientRect(); let i = small ? Math.min(R.length - 1, Math.floor(c(-(gg.top - 60) / (gg.height - H)) * R.length)) : R.findIndex((a) => a.getBoundingClientRect().bottom > line); if (i < 0) i = R.length - 1
    rw.style.setProperty('--q', c((line - r.top - H * (small ? 0.05 : 0.31)) / (r.height - H * (small ? 0.36 : 0.62))).toFixed(4))
    const f = film.getBoundingClientRect(), p = c(-f.top / Math.max(1, f.height - H)); film.style.setProperty('--p', p.toFixed(4)); film.style.setProperty('--g0', c((p - 0.45) * 2.2).toFixed(3))
    if (i === cur) return; cur = i; R.forEach((a, k) => { a.classList.toggle('on', k === i); a.classList.toggle('was', k < i) }); K.forEach((k, j) => k.style.setProperty('--v', j < i ? 1 : 0)); seg = [+R[i].dataset.a * F, +R[i].dataset.z * F]; const set = () => { v.currentTime = seg[0] + 0.05 }; load(v); v.readyState ? set() : v.addEventListener('loadedmetadata', set, { once: true })
  }
  const tick = () => { if (v.readyState) { if (v.currentTime >= seg[1] || v.currentTime < seg[0] - 0.3) v.currentTime = seg[0] + 0.05; K[cur]?.style.setProperty('--v', c((v.currentTime - seg[0]) / (seg[1] - seg[0])).toFixed(3)); if (v.ended && !calm) v.play().catch(() => {}) } requestAnimationFrame(tick) }
  addEventListener('scroll', () => requestAnimationFrame(go), { passive: true }); go(); requestAnimationFrame(tick)
  if (small) A('.onl').forEach((o) => { o.textContent = 'And on a laptop' })
})()
