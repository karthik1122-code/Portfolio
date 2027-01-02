// The form at the bottom of every page. Write a message, or ask for a call at a time that suits both of us.
const $ = (s) => document.querySelector(s), form = $('#em'), TO = 'hello.getwebloom@gmail.com'
// Public form key from web3forms.com. While it is empty, the button opens the visitor's own email app with everything filled in.
const KEY = '7a587157-c8c8-44e7-8332-9c04133f84c3'
const note = $('#en'), send = $('#es'), pick = $('#pick'), modes = [...form.querySelectorAll('[data-m]')], need = $('#ei')
let mode = 'write', day = 0, slot = null

// I'm free after class: 7 to 9 pm India time on weekdays, 2 to 9 pm at weekends. Shown in the visitor's own time.
const IST = 330 * 6e4, DAY = 864e5, HALF = 18e5
const days = () => {
  const out = [], today = Math.floor((Date.now() + IST) / DAY)
  for (let d = today; out.length < 6 && d < today + 12; d++) {
    const wd = new Date(d * DAY).getUTCDay(), from = wd % 6 === 0 ? 14 : 19, S = []
    for (let t = d * DAY - IST + from * 36e5, end = d * DAY - IST + 21 * 36e5; t <= end; t += HALF) { const h = new Date(t).getHours(); if (t > Date.now() + 3 * 36e5 && h >= 7 && h < 22) S.push(t) }
    if (S.length) out.push(S)
  }
  return out
}
const D = days(), fmt = (o) => new Intl.DateTimeFormat('en-GB', o)
const chip = (text, on, go) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(on)); b.append(...text); b.onclick = go; return b }
const small = (t) => { const s = document.createElement('small'); s.textContent = t; return s }
const label = () => { send.textContent = mode === 'write' ? 'Send it' : slot ? `Ask for ${fmt({ weekday: 'short', hour: '2-digit', minute: '2-digit' }).format(slot).replace(',', '')}` : 'Pick a time first' }
const paint = () => {
  $('#dy').replaceChildren(...D.map((S, i) => chip([small(fmt({ weekday: 'short' }).format(S[0])), fmt({ day: 'numeric', month: 'short' }).format(S[0])], i === day, () => { day = i; slot = null; paint() })))
  $('#tm').replaceChildren(...(D[day] || []).map((t) => chip([fmt({ hour: '2-digit', minute: '2-digit' }).format(t)], t === slot, () => { slot = t; paint() })))
  if (!D.length) $('#tm').textContent = 'My hours don’t reach your daytime. Write to me and we’ll find one.'
  $('#tz').textContent = `in your time (${Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, ' ')})`; label()
}
const set = (m) => { mode = m; modes.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === m))); pick.hidden = m !== 'call'; label() }
modes.forEach((b) => { b.onclick = () => set(b.dataset.m) }); paint()
if (KEY) note.textContent = 'It comes straight to my inbox. I use it to write back to you, and nothing else.'
const hash = () => { if (location.hash === '#call') set('call'); if (location.hash === '#start') set('write') }
addEventListener('hashchange', hash); hash()
document.addEventListener('click', (e) => { const a = e.target.closest('a[href="#call"],a[href="#start"]'); if (a) set(a.hash === '#call' ? 'call' : 'write') })

const mail = (d) => `mailto:${TO}?subject=${encodeURIComponent(d._subject)}&body=${encodeURIComponent(Object.entries(d).filter(([k, v]) => k[0] !== '_' && v).map(([k, v]) => `${k}: ${v}`).join('\n'))}`
const say = (t, k = '') => { note.className = k; note.replaceChildren(...[].concat(t)) }
form.onsubmit = async (e) => {
  e.preventDefault()
  if (mode === 'call' && !slot) return say('Pick a time above first.', 'bad')
  const bad = [...form.querySelectorAll('input,textarea')].find((i) => !i.checkValidity() || (i.required && !i.value.trim()))
  if (bad) { bad.focus(); return say(bad.type === 'email' ? 'I need your email so I can write back.' : bad.name === 'name' ? 'What should I call you?' : 'Tell me what you need, even in one line.', 'bad') }
  const f = new FormData(form), ist = slot && fmt({ weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(slot), own = slot && fmt({ weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }).format(slot)
  const d = { Name: f.get('name'), email: f.get('email'), Business: f.get('business'), Needs: f.get('need'), _honey: f.get('_honey'), _template: 'table', _subject: mode === 'call' ? `Call: ${f.get('name')}, ${ist} India time` : `Webloom: ${f.get('name')}` }
  if (mode === 'call') { d['Call, India time'] = ist; d['Call, their time'] = own }
  const link = (t) => { const a = document.createElement('a'); a.href = mail(d); a.textContent = t; return a }
  if (d._honey) return
  if (!KEY) {
    location.href = mail(d)
    const copy = document.createElement('button'); copy.type = 'button'; copy.className = 'cp9'; copy.textContent = 'Copy it'
    copy.onclick = async () => { try { await navigator.clipboard.writeText(decodeURIComponent(mail(d).split('&body=')[1])); copy.textContent = 'Copied' } catch { copy.textContent = 'Couldn’t copy' } }
    return say(['Your email app should be open with this filled in. Press send there and it’s with me. Nothing opened? ', copy, ` and send it to ${TO}.`], 'ok')
  }
  send.disabled = true; say('Sending…')
  try {
    const { _subject, _honey, _template, ...rest } = d
    const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: AbortSignal.timeout(15000), body: JSON.stringify({ access_key: KEY, subject: _subject, from_name: 'Webloom site', ...rest }) }), j = await r.json()
    if (!r.ok || !j.success) throw 0
    say(mode === 'call' ? `Got it. I’ll write to ${d.email} to confirm ${own}, with a link for the call.` : `Got it. I’ll write to ${d.email} in the evening, India time.`, 'ok'); form.reset()
  } catch { say(['That didn’t go through. Your words are still here. ', link('Send it as an email instead'), '.'], 'bad') }
  send.disabled = false
}
