// Moving between pages goes through the loom: two sets of threads close over the screen, and open on the next page.
(() => {
  const T = { nohold: ['#e4202b', '#f6f4f2'], rook: ['#a9b9c2', '#4a2418'], keyhole: ['#d7f25c', '#101510'], nightshift: ['#221f4d', '#b9b4ff'], folded: ['#ffc832', '#33150a'], sevens: ['#2d6fd0', '#cdb98a'], twocoats: ['#3d6650', '#7d2331'], hedgerow: ['#7fbfdf', '#1d5b34'], longlight: ['#b7b4ea', '#e9a3bd'], margin: ['#1a26f0', '#eceeff'], northlight: ['#0f3b2d', '#f3a6b8'], studio: ['#0a0a0b', '#f4f4f5'] }
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = innerWidth < 1100, V = small ? 6 : 14, H = small ? 11 : 8, D = 520, G = small ? 26 : 22, E = 'cubic-bezier(.7,0,.2,1)'
  const store = { get() { try { return sessionStorage.getItem('weave') } catch { return null } }, set(v) { try { v ? sessionStorage.setItem('weave', v) : sessionStorage.removeItem('weave') } catch {} } }
  const shade = (c, a) => `linear-gradient(${a}deg,color-mix(in srgb,${c},#000 26%),${c} 22% 78%,color-mix(in srgb,${c},#000 26%))`
  const cloth = ([a, b]) => {
    const w = document.createElement('div'); w.setAttribute('aria-hidden', 'true'); w.style.cssText = 'position:fixed;inset:0;z-index:9999;pointer-events:none;overflow:hidden'
    const add = (css) => { const i = document.createElement('i'); i.style.cssText = 'position:absolute;' + css; w.append(i); return i }
    const v = [...Array(V)].map((_, i) => add(`top:0;bottom:0;left:${(i * 100) / V}%;width:${100 / V + 0.1}%;background:${shade(a, 90)}`))
    // the crossing threads are cut away at every other one, so they pass over and under
    const h = [...Array(H)].map((_, j) => add(`left:0;right:0;top:${(j * 100) / H}%;height:${100 / H + 0.1}%;background:${shade(b, 180)};-webkit-mask:repeating-linear-gradient(90deg,${j % 2 ? '#0000 0 ' : '#000 0 '}${100 / V}%,${j % 2 ? '#000' : '#0000'} ${100 / V}% ${200 / V}%);mask:repeating-linear-gradient(90deg,${j % 2 ? '#0000 0 ' : '#000 0 '}${100 / V}%,${j % 2 ? '#000' : '#0000'} ${100 / V}% ${200 / V}%)`))
    document.body.append(w); return { w, v, h }
  }
  const move = ({ v, h }, open) => Promise.all([...v.map((e, i) => [e, `0 ${i % 2 ? 101 : -101}%`, i * G + (open ? 170 : 0)]), ...h.map((e, j) => [e, `${j % 2 ? 101 : -101}% 0`, j * G * 1.4 + (open ? 0 : 200)])].map(([e, far, d]) => e.animate(open ? [{ translate: '0 0' }, { translate: far }] : [{ translate: far }, { translate: '0 0' }], { duration: D, delay: d, easing: E, fill: 'both' }).finished))
  // arriving
  const from = store.get(); store.set(null)
  if (from && T[from] && !calm) { const k = cloth(T[from]); const go = () => move(k, true).then(() => k.w.remove()); if (document.readyState === 'complete') go(); else { let done = 0; const once = () => { if (!done) { done = 1; requestAnimationFrame(() => requestAnimationFrame(go)) } }; addEventListener('load', once); setTimeout(once, 900) } }
  // leaving
  let busy = 0
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]'); if (!a || calm || busy || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return
    const home = /\/(?:index\.html)?$/.test(a.pathname) && !/\/work\//.test(a.pathname) && a.pathname !== location.pathname; const m = a.matches('.made') || home ? 'studio' : (a.pathname.match(/\/(?:work|case)\/([a-z]+)(?:\/(?:index\.html)?|\.html)$/) || [])[1]; if (!m || !T[m] || a.origin !== location.origin) return
    e.preventDefault(); busy = 1; store.set(m); const k = cloth(T[m]); move(k, false).then(() => { location.href = a.href })
  })
  addEventListener('pageshow', (e) => { if (e.persisted) { busy = 0; document.querySelectorAll('body>div[aria-hidden][style*="z-index:9999"],body>div[aria-hidden][style*="z-index: 9999"]').forEach((x) => x.remove()); store.set(null) } })
})()
