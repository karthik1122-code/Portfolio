// Woven swatches. One dot of the picture is one thread, so a price or a photo turns into cloth.
// Swatch(canvas, { cell, paint(ctx, w, h), pink, warp }) -> { to(progress), redo(), kick(force) }
window.Swatch = (cv, o) => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, g = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), mk = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, w), height: Math.max(1, h) }), rn = (n) => { const x = Math.sin(n * 91.345 + 7.1) * 47453.5453; return x - Math.floor(x) }
  let s, W, H, art, cloth, bare, light, p = calm ? 1 : 0, want = p, vel = 0, sw = 0, raf = 0, t0 = 0
  // the light on the threads: over, under, over, under. Eight by eight, so no two neighbours match.
  const tile = () => { const n = 8, t = mk(n * s, n * s), c = t.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, n * s, n * s)
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const up = (x + y) % 2, X = x * s, Y = y * s, k = 0.07 * rn(up ? x * 3.3 : y * 5.7 + 40), across = up ? c.createLinearGradient(X, 0, X + s, 0) : c.createLinearGradient(0, Y, 0, Y + s), along = up ? c.createLinearGradient(0, Y, 0, Y + s) : c.createLinearGradient(X, 0, X + s, 0)
      across.addColorStop(0, `rgba(0,0,0,${0.42 + k})`); across.addColorStop(0.2, `rgba(0,0,0,${0.1 + k})`); across.addColorStop(0.42, `rgba(0,0,0,${k})`); across.addColorStop(0.75, `rgba(0,0,0,${0.13 + k})`); across.addColorStop(1, `rgba(0,0,0,${0.5 + k})`); c.fillStyle = across; c.fillRect(X, Y, s, s)
      along.addColorStop(0, 'rgba(0,0,0,.27)'); along.addColorStop(0.24, 'rgba(0,0,0,0)'); along.addColorStop(0.76, 'rgba(0,0,0,0)'); along.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = along; c.fillRect(X, Y, s, s)
      if (s > 5) { c.save(); c.beginPath(); c.rect(X, Y, s, s); c.clip(); c.lineWidth = 0.7; for (let q = -2; q < 6; q++) { c.strokeStyle = q % 2 ? 'rgba(0,0,0,.10)' : 'rgba(255,255,255,.13)'; c.beginPath(); if (up) { c.moveTo(X, Y + (q * s) / 4); c.lineTo(X + s, Y + (q * s) / 4 + s * 0.55) } else { c.moveTo(X + (q * s) / 4, Y); c.lineTo(X + (q * s) / 4 + s * 0.55, Y + s) } c.stroke() } c.restore() } }
    return t }
  const build = () => { const cell = o.cell || 3, bw = cv.clientWidth, bh = cv.clientHeight; if (!bw || !bh) return false; const ns = Math.max(2, Math.round(cell * dpr)); if (ns !== s) { s = ns; light = tile() }
    const pad = (o.pad ?? 14) * dpr; cv.width = Math.round(bw * dpr); cv.height = Math.round(bh * dpr); W = Math.floor((cv.width - pad * 2) / s); H = Math.floor((cv.height - pad * 2) / s); art = mk(W, H); const a = art.getContext('2d', { willReadFrequently: false }); a.imageSmoothingQuality = 'high'; o.paint(a, W, H)
    const w = W * s, h = H * s; cloth = mk(w, h); const c = cloth.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(art, 0, 0, w, h)
    if (o.warp) { const k = mk(2 * s, 2 * s), q = k.getContext('2d'); q.fillStyle = o.warp; q.fillRect(s, 0, s, s); q.fillRect(0, s, s, s); c.globalAlpha = o.mix ?? 0.16; c.fillStyle = c.createPattern(k, 'repeat'); c.fillRect(0, 0, w, h); c.globalAlpha = 1 }
    c.globalCompositeOperation = 'multiply'; c.fillStyle = c.createPattern(light, 'repeat'); c.fillRect(0, 0, w, h)
    c.globalCompositeOperation = 'color-dodge'; c.fillStyle = 'rgb(52,52,52)'; c.fillRect(0, 0, w, h)
    // how it hangs
    c.globalCompositeOperation = 'soft-light'; const f = c.createLinearGradient(0, 0, w, h * 0.12); [[0, 0.32], [0.1, -0.28], [0.22, 0.42], [0.36, -0.36], [0.5, 0.26], [0.63, -0.3], [0.77, 0.46], [0.9, -0.34], [1, 0.1]].forEach(([x, v]) => f.addColorStop(x, v > 0 ? `rgba(255,255,255,${v * (o.fold ?? 1)})` : `rgba(0,0,0,${-v * (o.fold ?? 1)})`)); c.fillStyle = f; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'
    bare = mk(w, h); const b = bare.getContext('2d'); b.drawImage(cloth, 0, 0); b.globalCompositeOperation = 'destination-in'; const k2 = mk(2 * s, s), q2 = k2.getContext('2d'); q2.fillStyle = '#000'; q2.fillRect(s * 0.2, 0, s * 0.6, s); b.fillStyle = b.createPattern(k2, 'repeat'); b.fillRect(0, 0, w, h)
    if (o.pink) for (const z of [c, b]) { const r = o.pink * dpr, nx = Math.round(w / r / 2), ny = Math.round(h / r / 2), sx = w / nx, sy = h / ny; z.globalCompositeOperation = 'destination-in'; z.fillStyle = '#000'; z.beginPath(); z.moveTo(0, 0); for (let i = 0; i < nx; i++) { z.lineTo((i + 0.5) * sx, r * 0.9); z.lineTo((i + 1) * sx, 0) } for (let i = 0; i < ny; i++) { z.lineTo(w - r * 0.9, (i + 0.5) * sy); z.lineTo(w, (i + 1) * sy) } for (let i = nx; i > 0; i--) { z.lineTo((i - 0.5) * sx, h - r * 0.9); z.lineTo((i - 1) * sx, h) } for (let i = ny; i > 0; i--) { z.lineTo(r * 0.9, (i - 0.5) * sy); z.lineTo(0, (i - 1) * sy) } z.fill() }
    return true }
  const draw = () => { if (!cloth) return; const w = W * s, h = H * s, x0 = (cv.width - w) / 2, y0 = (cv.height - h) / 2; g.clearRect(0, 0, cv.width, cv.height); const side = o.across, top = (side ? w : h) * p, hang = Math.abs(sw) > 0.15
    if (p < 1) { g.globalAlpha = 0.34; g.drawImage(bare, x0, y0); g.globalAlpha = 1 }
    if (top < 1) return
    if (!hang) side ? g.drawImage(cloth, 0, 0, top, h, x0, y0, top, h) : g.drawImage(cloth, 0, 0, w, top, x0, y0, w, top)
    else { const n = Math.ceil(5 * dpr); for (let y = 0; y < top; y += n) { const u = y / h, d = sw * dpr * u ** 1.5 * Math.cos(u * 1.9 - 0.5); g.drawImage(cloth, 0, y, w, Math.min(n, top - y), x0 + d, y0 + y, w, Math.min(n, top - y)) } }
    if (p < 1 && !side) { const q = (p * H * 0.5) % 1, X = x0 + w * (q < 0.5 ? q * 2 : 2 - q * 2); g.fillStyle = o.shuttle || '#c9f24b'; g.beginPath(); g.roundRect(X - 26 * dpr, y0 + top - 3 * dpr, 52 * dpr, 7 * dpr, 4 * dpr); g.fill() } }
  const tick = (t) => { const dt = Math.min(0.04, (t - (t0 || t)) / 1000); t0 = t; p += Math.sign(want - p) * Math.min(Math.abs(want - p), dt / (o.time || 1.3)); vel += (-sw * 62 - vel * 3.4) * dt; sw += vel * dt; draw(); if (p !== want || Math.abs(vel) > 1 || Math.abs(sw) > 0.2) raf = requestAnimationFrame(tick); else { raf = 0; t0 = 0; sw = vel = 0; draw() } }
  const run = () => { if (!raf) { t0 = 0; raf = requestAnimationFrame(tick) } }
  const api = { to(v, hard) { want = v; if (calm || hard) { p = v; draw() } else run() }, redo() { if (build()) draw() }, kick(v) { if (calm) return; vel += v; run() }, get at() { return p } }
  document.fonts.ready.then(() => { api.redo() }); let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; api.redo() } }); return api
}
