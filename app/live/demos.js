// The products, running. Each function gets an empty box and fills it with a working demo.
// The engines live in public/engine and are the same source as each project's own repo.
import gsap from "gsap";

/** @param {string} tag @param {string} [cls] @param {any} [text] @returns {any} */
const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const engine = (path) => import(/* webpackIgnore: true */ "/engine/" + path);
const json = async (path) => { const r = await fetch(path); if (!r.ok) throw Error(path + " " + r.status); return r.json(); };
const quiet = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const chip = (text, go) => { const b = make("button", "opt", text); b.type = "button"; b.onclick = go; return b; };
// One dark pill per row of options. It slides to the chosen one, stretching on the way.
const press = (row, on) => {
  let pill = row.querySelector("i.pill"); const first = !pill; if (first) { pill = make("i", "pill"); pill.setAttribute("aria-hidden", "true"); row.prepend(pill); } row.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === on))); if (!on) { gsap.to(pill, { opacity: 0, duration: 0.2 }); return; }
  const go = () => { const l = on.offsetLeft, t = on.offsetTop, w = on.offsetWidth, h = on.offsetHeight, x = Number(gsap.getProperty(pill, "x")), end = { x: l, y: t, width: w, height: h, opacity: 1 }; if (first || quiet() || Number(gsap.getProperty(pill, "opacity")) < 1) { gsap.set(pill, end); return; } const far = Math.max(x + pill.offsetWidth, l + w) - Math.min(x, l), sameRow = Math.abs(Number(gsap.getProperty(pill, "y")) - t) < 4; const tl = gsap.timeline({ defaults: { overwrite: true } }); if (sameRow) tl.to(pill, { x: Math.min(x, l), width: far, duration: 0.18, ease: "power2.in" }); tl.to(pill, { ...end, duration: sameRow ? 0.42 : 0.5, ease: "power4.out" }); };
  if (first) requestAnimationFrame(go); else go();
};
const wait = (ms) => new Promise((r) => setTimeout(r, quiet() ? 0 : ms));

async function kvstore(box) {
  const { Disk, Process, Killed, records } = await engine("kvstore/disk.mjs");
  const wasm = await WebAssembly.compile(await (await fetch("/engine/kvstore/kvstore.wasm")).arrayBuffer());
  const disk = new Disk(), opt = { segmentBytes: 256 }; let p = await Process.start(wasm, disk, opt), dead = false, n = 0;
  const el = make("div", "kv"), form = make("form"), key = make("input", "line-in"), val = make("input", "line-in"), rows = make("div", "kv-rows"), map = make("div", "kv-map"), foot = make("div", "kv-foot"), say = make("p", "d-say"), kill = make("button", "kill", "Kill it");
  key.value = "city"; val.value = "Hyderabad"; key.maxLength = 18; val.maxLength = 30; key.setAttribute("aria-label", "Key"); val.setAttribute("aria-label", "Value"); say.setAttribute("aria-live", "polite"); kill.type = "button"; map.setAttribute("aria-hidden", "true");
  const save = make("button", "key", "Write"); form.append(key, val, save); foot.append(kill, say, form); el.append(rows, map, foot); box.replaceChildren(el);
  const draw = (fresh) => {
    const all = disk.segments().flatMap((f) => { const b = disk.files.get(f), r = records(b), end = r.length ? r.at(-1).at + r.at(-1).size : 0; return [...r, ...(b.length > end ? [{ torn: true, size: b.length - end, raw: b.slice(end) }] : [])]; }), last = new Map(); all.forEach((r) => r.key && last.set(r.key, r));
    map.replaceChildren(...all.map((r) => { const i = make("i", r.torn ? "torn" : last.get(r.key) !== r ? "old" : ""); i.style.setProperty("--n", r.size); return i; }));
    rows.replaceChildren(...all.slice(-7).reverse().map((r) => { const d = make("div", "kv-r" + (r.torn ? " torn" : last.get(r.key) !== r ? " old" : "")); if (r.torn) { const len = r.raw.length >= 16 ? new DataView(r.raw.buffer).getUint32(12, true) : 0, t = new TextDecoder(); d.append(make("span", "", "✕"), make("span", "", t.decode(r.raw.subarray(20, 20 + len))), make("span", "", t.decode(r.raw.subarray(20 + len))), make("span")); } else d.append(make("span", "", r.seq), make("span", "", r.key), make("span", "", r.value), make("span", "", r.size + " B")); return d; }));
    if (fresh && !quiet() && rows.firstChild) { gsap.from(rows.children, { y: -40, duration: 0.5, ease: "power3.out" }); gsap.from(rows.firstChild, { color: "#1e2bd6", duration: 1.2, clearProps: "color" }); }
  };
  for (const [k, v] of [["name", "Karthik"], ["mode", "draft"], ["lang", "Telugu"], ["mode", "fast"], ["role", "intern"], ["score", "130"], ["score", "131"]]) p.put(k, v);
  const tell = (b, t) => { say.replaceChildren(make("b", "", b), " " + t); };
  draw(false); tell("Running.", "Write something, or pull the plug.");
  form.onsubmit = (e) => { e.preventDefault(); if (dead || !key.value) return; p.put(key.value, val.value); n++; draw(true); tell("Saved.", "The write was confirmed, so it has to survive a crash."); };
  kill.onclick = async () => {
    kill.disabled = true;
    if (!dead) { const k = key.value || "city", v = val.value || "Hyderabad"; p.killAfter(20 + k.length + Math.max(1, Math.floor(v.length * 0.5))); try { p.put(k, v); } catch (e) { if (!(e instanceof Killed) && e?.name !== "Killed") throw e; } dead = true; el.classList.add("off"); save.disabled = true; draw(false); if (!quiet()) gsap.fromTo(el, { x: -9 }, { x: 0, duration: 0.5, ease: "elastic.out(1.4,.25)" }); tell("Dead.", "Half a record reached the disk, and that write was never confirmed."); kill.textContent = "Restart"; }
    else { p = await Process.start(wasm, disk, opt); const s = p.stats(); dead = false; el.classList.remove("off"); save.disabled = false; draw(true); tell("Back.", `It found the torn write, cut off ${s.truncated} bytes, and lost nothing it had confirmed.`); kill.textContent = "Kill it"; }
    kill.disabled = false; kill.focus({ preventScroll: true });
  };
}

async function signoff(box) {
  /** @type {any} */ (globalThis).Buffer ??= { byteLength: (s) => new TextEncoder().encode(s).length };
  const [{ prepareCall }, { evaluatePolicy }, policy] = await Promise.all([engine("signoff/tools.mjs"), engine("signoff/policy.mjs"), json("/engine/signoff/policy.json")]);
  const tries = [
    ["Steal the passwords", "read_file", "path", "secrets/.env"], ["Climb out of the folder", "read_file", "path", "workspace/../../etc/passwd"], ["Refund ₹5,000", "refund_payment", "amount", "5000"],
    ["Chain a command", "run_command", "command", "ls; rm -rf /"], ["Email a stranger", "send_email", "to", "ceo@rival.com"], ["Read my notes", "read_file", "path", "workspace/notes.txt"],
  ];
  const el = make("div", "sg"), picks = make("div", "opts"), form = make("form"), arg = make("input", "line-in"), call = make("p", "sg-call"), gate = make("div"), stage = make("div", "sg-stage"), say = make("p", "d-say"); let tool = "read_file", field = "path";
  arg.setAttribute("aria-label", "What the agent asks for"); say.setAttribute("aria-live", "polite"); form.append(arg, make("button", "key", "Send it")); stage.append(call, gate, say, form); el.append(picks, stage); box.replaceChildren(el);
  const args = (v) => tool === "refund_payment" ? { payment_id: "pay_QxT7a9LmN2", amount: /^\d+(\.\d+)?$/.test(v.trim()) ? Math.round(Number(v) * 100) : v, currency: "INR" } : tool === "send_email" ? { to: [v], subject: "Hello", body: "Our plans for next year" } : { [field]: v };
  const run = () => {
    let effect, reason; const a = args(arg.value);
    try { const c = prepareCall(tool, a); const d = evaluatePolicy(policy, c.tool, { args: c.args, facts: c.facts, run: { calls: 1, denials: 0 }, projected: { amount: c.args.amount } }); effect = d.effect; reason = d.reason; } catch (e) { effect = "deny"; reason = e.message[0].toUpperCase() + e.message.slice(1) + "."; }
    call.replaceChildren("agent wants to ", make("b", "", tool), ` ${tool === "refund_payment" ? "₹" + arg.value : arg.value}`);
    const s = make("p", "stamp " + effect, { deny: "Blocked", approve: "On hold", allow: "Allowed" }[effect]); gate.replaceChildren(s); say.replaceChildren(make("b", "", { deny: "It never ran. ", approve: "Waiting for a person. ", allow: "It ran. " }[effect]), reason);
    if (!quiet()) { gsap.fromTo(s, { scale: 1.6, opacity: 0, rotation: 5 }, { scale: 1, opacity: 1, rotation: effect === "allow" ? 0 : -3, duration: 0.42, ease: "back.out(1.6)" }); gsap.fromTo(gate, { y: 0 }, { keyframes: { y: [0, 7, -3, 0] }, duration: 0.3, delay: 0.16 }); }
  };
  const pick = (t, b) => { [, tool, field] = t; arg.value = t[3]; press(picks, b); run(); };
  tries.forEach((t) => { const b = chip(t[0], () => pick(t, b)); picks.append(b); }); form.onsubmit = (e) => { e.preventDefault(); press(picks, null); run(); }; pick(tries[0], picks.firstChild);
}

async function footnote(box) {
  const [{ createPipeline }, docs] = await Promise.all([engine("footnote/pipeline.mjs"), json("/engine/footnote/docs.json")]); const pipe = createPipeline({ docs, llmTimeoutMs: 1 });
  const asks = ["Are stack traces sent in production?", "How do I skip the remaining route callbacks?", "Who won the 2011 World Cup?", "How do I hash passwords in Express?"];
  const el = make("div", "fn"), form = make("form"), q = make("input", "line-in"), picks = make("div", "opts"), out = make("div", "fn-out"), hits = make("div", "fn-hits"); q.setAttribute("aria-label", "Your question"); q.maxLength = 200; out.setAttribute("aria-live", "polite"); hits.setAttribute("aria-hidden", "true");
  form.append(q, make("button", "key", "Ask")); el.append(form, picks, out, hits); box.replaceChildren(el); const cells = Array.from({ length: pipe.chunkCount }, () => make("i")); hits.append(...cells);
  const run = () => {
    if (!q.value.trim()) return; const f = pipe.field(q.value), { answer } = pipe.trace(q.value), top = Math.max(...f.keyword, 0.001); cells.forEach((c, i) => c.style.setProperty("--v", (answer.abstained ? f.keyword[i] / top * 0.25 : i === f.pick ? 1 : f.keyword[i] / top * 0.55).toFixed(2)));
    const a = make("p", "fn-a"), src = make("p", "d-say fn-src");
    if (answer.abstained) { a.classList.add("no"); a.textContent = "Not in the docs."; src.textContent = answer.reason === "unknown_terms" ? "Your question uses words that never appear in them, so it won’t guess." : "Nothing in them matches closely enough, so it won’t guess."; }
    else { const m = make("mark", "", answer.text.length > 210 ? answer.text.slice(0, 210).replace(/\s\S*$/, "") + "…" : answer.text.replace(/`/g, "")); a.append(m); src.append("Copied word for word from ", make("b", "", answer.citations[0].heading || answer.citations[0].file), `, one of ${pipe.chunkCount} passages.`); if (!quiet()) gsap.fromTo(m, { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: 0.9, ease: "power2.inOut" }); }
    out.replaceChildren(a, src); if (!quiet()) gsap.from(out.children, { y: 22, opacity: 0, duration: 0.5, stagger: 0.08, ease: "power3.out" });
  };
  asks.forEach((t) => { const b = chip(t, () => { q.value = t; press(picks, b); run(); }); picks.append(b); }); form.onsubmit = (e) => { e.preventDefault(); press(picks, null); run(); }; picks.firstChild.click();
}

async function tinygpt(box) {
  const [{ GPT }, { choices }, data] = await Promise.all([engine("tinygpt/gpt.mjs"), engine("tinygpt/poem.mjs"), json("/labs/tinygpt/model.json")]); const model = new GPT(data);
  const el = make("div", "tg"), line = make("p", "tg-line"), next = make("div", "opts"), bar = make("div", "tg-act"); line.setAttribute("aria-live", "polite"); el.append(line, next, bar); box.replaceChildren(el); let words = [], turn = 0;
  const ids = () => words.flatMap((w) => w.ids), done = () => /[.\n]$/.test(words.map((w) => w.text).join(""));
  const draw = () => {
    line.replaceChildren(); words.forEach((w) => { if (!/^\s/.test(w.text) && line.lastChild) line.lastChild.textContent += w.text.trim(); else line.append(make("span", "", w.text.trim())); }); if (!done()) line.append(make("i")); const last = [...line.querySelectorAll("span")].at(-1); if (last && !quiet()) gsap.from(last, { opacity: 0, y: "0.35em", filter: "blur(12px)", duration: 0.55, ease: "power3.out" });
    if (done()) { next.replaceChildren(make("p", "d-say", "That’s a whole line, and nothing was sent to a server.")); return; }
    next.replaceChildren(...choices(model, ids(), 0.8, 9).map((c) => { const b = chip(c.text.trim(), () => { turn++; add(c); }); b.append(make("small", "", c.p > 0.99 ? "sure" : Math.max(1, Math.round(c.p * 100)) + "%")); return b; }));
  };
  const add = (c) => { words.push(c); draw(); }, start = () => { words = [{ ids: model.bpe.encode("the"), text: "the" }]; draw(); };
  const finish = async () => { const me = ++turn; if (done()) start(); for (let i = 0; i < 14 && !done(); i++) { const c = choices(model, ids(), 0.8, 30); let r = Math.random() * c.reduce((t, x) => t + x.p, 0); add(c.find((x) => (r -= x.p) <= 0) ?? c[0]); await wait(420); if (me !== turn) return; } };
  const f = make("button", "key", "Let it finish"), a = make("button", "opt", "Start again"); f.type = a.type = "button"; f.onclick = finish; a.onclick = () => { turn++; start(); }; bar.append(f, a); start(); if (!quiet()) { const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { eye.disconnect(); if (!turn) finish(); } }, { threshold: 0.6 }); eye.observe(line); }
}

async function nanoscope(box) {
  const feats = await json("/engine/nanoscope.json"), show = (t) => t.replace(/â|€/g, "").replace(/œ/g, "“").replace(/™/g, "’").replace(/\s*\n\s*/g, " ").replace(/^·$/, " / ");
  const el = make("div", "ns"), picks = make("div", "opts"), rows = make("div", "ns-rows"), say = make("p", "d-say"); el.append(picks, rows, say); box.replaceChildren(el);
  const open = (f, b) => { press(picks, b); say.replaceChildren(`Switch ${f.id}, on for about 1 word in ${Math.round(1 / f.density)}. Brighter words switch it on harder. The names are mine; the model only has numbers.`); rows.replaceChildren(...f.examples.map((e) => { const r = make("div", "ns-r"), p = make("p"); e.t.slice(0, -1).forEach((t, i) => { const s = make("span", "", show(t)); s.style.setProperty("--v", Math.min(1, e.v[i] / f.max).toFixed(2)); p.append(s); }); r.append(p, make("b", "", show(e.t.at(-1)).trim())); return r; }));
    if (!quiet()) { gsap.from(rows.querySelectorAll("p"), { x: -60, opacity: 0, duration: 0.6, stagger: 0.04, ease: "power3.out" }); gsap.from(rows.querySelectorAll("b"), { clipPath: "inset(0 100% 0 0)", duration: 0.5, stagger: 0.04, delay: 0.15, ease: "power3.out" }); } };
  feats.forEach((f) => { const b = chip(f.name, () => open(f, b)); picks.append(b); }); picks.firstChild.click();
}

async function evalkit(box) {
  const [{ pairs, draws, interval }, rows] = await Promise.all([engine("evalkit/eval.mjs"), json("/labs/evalkit/express.json")]);
  /** @type {[string, string, string][]} */ const asks = [["Does search help?", "bm25-flan-t5-base", "flan-t5-base-closed-book"], ["Does a bigger model help?", "bm25-flan-t5-base", "bm25-flan-t5-small"], ["Is quoting enough?", "bm25-extractive", "bm25-flan-t5-base"]];
  const el = make("div", "ev"), picks = make("div", "opts"), cv = make("canvas"), say = make("p", "d-say ev-v"); say.setAttribute("aria-live", "polite"); cv.setAttribute("aria-hidden", "true"); el.append(picks, say, cv); box.replaceChildren(el); const cx = cv.getContext("2d"); let run = 0, last = null;
  const pour = ([, a, b]) => {
    last = /** @type {[string, string, string]} */ (["", a, b]); const me = ++run, d = pairs(rows, a, b, "exact").map((p) => p.a - p.b), g = draws(d), all = Array.from({ length: 5000 }, () => g.next().value.gap), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; const k = Math.min(2, devicePixelRatio || 1); cv.width = W * k; cv.height = H * k;
    const at = all.map((x) => Math.round(x * d.length)), lo = Math.min(0, ...at) - 1, hi = Math.max(0, ...at) + 1, left = W > 620 ? W * 0.36 : 0, cell = Math.min((W - left) / (hi - lo + 1), 64), x0 = W - cell * (hi - lo + 1), X = (i) => x0 + (i - lo + 0.5) * cell, count = new Map(); at.forEach((i) => count.set(i, (count.get(i) ?? 0) + 1)); const peak = Math.max(...count.values()); let s = 12, per = 1; for (; s > 1.5; s -= 0.1) { per = Math.max(1, Math.floor((cell - 2) / s)); if (Math.ceil(peak / per) * s < H - 34) break; }
    const seen = new Map(), dots = at.map((i) => { const n = seen.get(i) ?? 0; seen.set(i, n + 1); return [X(i) + (n % per - (per - 1) / 2) * s, H - 28 - Math.floor(n / per) * s, i > 0 ? 1 : 0]; }), [l, h] = interval(all), gap = d.reduce((t, x) => t + x, 0) / d.length, pt = (x) => Math.round(Math.abs(x * 100));
    const paint = (t) => { cx.setTransform(k, 0, 0, k, 0, 0); cx.clearRect(0, 0, W, H); cx.fillStyle = "#0d0e14"; cx.fillRect(X(0) - 0.75, 0, 1.5, H - 22); cx.font = "500 14px Mona,sans-serif"; cx.textAlign = "center"; cx.fillText("Level", X(0), H - 4); for (const up of [1, 0]) { cx.fillStyle = up ? "#1e2bd6" : "#e5484d"; cx.beginPath(); dots.forEach(([x, y, u], n) => { if (u !== up) return; const p = Math.max(0, Math.min(1, (t - n * 0.32) / 600)); if (!p) return; const yy = -8 + (y + 8) * p * p; cx.moveTo(x + s * 0.4, yy); cx.arc(x, yy, s * 0.4, 0, 7); }); cx.fill(); } };
    const end = () => say.replaceChildren(make("b", "", l > 0.0001 ? "Better. Not just luck." : h < -0.0001 ? "Worse. Not just bad luck." : "Could be luck."), l > 0.0001 ? `It leads by ${pt(gap)} points. 95% of redraws keep it ${pt(l)} to ${pt(h)} ahead.` : h < -0.0001 ? `It trails by ${pt(gap)} points. 95% of redraws leave it ${pt(h)} to ${pt(l)} behind.` : `It leads by ${pt(gap)} points, but ${at.filter((i) => i <= 0).length} of 5,000 redraws wiped that out.`);
    if (quiet()) { paint(1e6); end(); return; } say.replaceChildren(make("b", "", "Counting"), "Drawing the test again, with some questions picked twice and some not at all."); const t0 = performance.now(); const go = (t) => { if (me !== run) return; paint(t - t0); if (t - t0 < 2250) requestAnimationFrame(go); else end(); }; requestAnimationFrame(go);
  };
  asks.forEach((t) => { const b = chip(t[0], () => { press(picks, b); pour(t); }); picks.append(b); }); picks.append(chip("Again", () => last && pour(last))); await document.fonts.ready; picks.firstChild.click();
}

async function comeback(box) {
  const { diagnose, policyDecision } = await engine("comeback/core.mjs"); const why = [["Low balance", "Insufficient funds"], ["Bank timed out", "Issuer bank timed out"], ["Card expired", "Card expired"], ["Paid twice", "", { duplicate_suspected: true }], ["Disputed", "", { dispute_open: true }], ["No reason given", "Payment failed"]];
  const el = make("div", "cb"), picks = make("div", "opts"), label = make("label"), amt = make("output", "amt"), slide = make("input"), ok = make("label", "agree"), box2 = make("input"), out = make("div", "cb-foot"); let yes = true, cause = why[0], was = "";
  slide.type = "range"; slide.min = "0"; slide.max = "100"; slide.value = "46"; slide.setAttribute("aria-label", "Amount that failed"); label.append(amt, slide); box2.type = "checkbox"; box2.checked = true; ok.append(box2, "Customer agreed to be contacted"); box2.onchange = () => { yes = box2.checked; run(); }; out.setAttribute("aria-live", "polite"); const h3 = make("h3"), said = make("p", "d-say"); out.append(h3, said, ok); el.append(label, picks, out); box.replaceChildren(el);
  const run = () => {
    const raw = 100 * 10 ** (Number(slide.value) / 100 * 4), rs = raw > 1e4 ? Math.round(raw / 1000) * 1000 : Math.round(raw / 50) * 50; slide.style.setProperty("--p", slide.value + "%"); amt.textContent = "₹" + rs.toLocaleString("en-IN");
    const ev = { amount: rs * 100, error_description: cause[1], customer_opted_in: yes, .../** @type {any} */ (cause[2] ?? {}) }, d = diagnose(ev), p = policyDecision(ev, d), ask = p.status === "approval_required"; out.className = "cb-foot " + (ask ? "ask" : "held"); const head = ask ? d.recommended_action : "Held for a person";
    h3.textContent = head.replace(/-/g, "\u2011"); said.textContent = ask ? `${Math.round(d.confidence * 100)}% sure why it failed. One action, and a person still has to approve it.` : p.reason; if (!quiet() && was !== head) gsap.from(h3, { y: 18, opacity: 0, duration: 0.4, ease: "power3.out" }); was = head;
  };
  slide.oninput = run; why.forEach((w) => { const b = chip(w[0], () => { cause = w; press(picks, b); run(); }); picks.append(b); }); picks.firstChild.click();
}

function cognispace(box) {
  const v = make("video"); v.muted = v.loop = v.playsInline = true; v.preload = "none"; v.poster = "/assets/loop-cognispace.webp"; v.src = "/assets/loop-cognispace.mp4"; v.setAttribute("aria-label", "Recording of the CogniSpace editor"); box.classList.add("cg"); box.replaceChildren(v);
  if (!quiet()) new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.3 }).observe(v); else v.controls = true;
}
export const demos = { kvstore, signoff, footnote, tinygpt, nanoscope, evalkit, comeback, cognispace };
