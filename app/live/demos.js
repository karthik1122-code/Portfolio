// The products, running. Each function gets an empty box and fills it with a working demo.
// The engines live in public/engine and are the same source as each project's own repo.
import gsap from "gsap";

/** @param {string} tag @param {string} [cls] @param {any} [text] @returns {any} */
export const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const engine = (path) => import(/* webpackIgnore: true */ "/engine/" + path);
const json = async (path) => { const r = await fetch(path); if (!r.ok) throw Error(path + " " + r.status); return r.json(); };
export const quiet = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const chip = (text, go) => { const b = make("button", "opt", text); b.type = "button"; b.onclick = go; return b; };
// One dark pill per row of options. It slides to the chosen one, stretching on the way.
export const press = (row, on) => {
  let pill = row.querySelector("i.pill"); const first = !pill; if (first) { pill = make("i", "pill"); pill.setAttribute("aria-hidden", "true"); row.prepend(pill); } row.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === on))); if (!on) { gsap.to(pill, { opacity: 0, duration: 0.2 }); return; }
  const go = () => { const l = on.offsetLeft, t = on.offsetTop, w = on.offsetWidth, h = on.offsetHeight, x = Number(gsap.getProperty(pill, "x")), end = { x: l, y: t, width: w, height: h, opacity: 1 }; if (first || quiet() || Number(gsap.getProperty(pill, "opacity")) < 1) { gsap.set(pill, end); return; } const far = Math.max(x + pill.offsetWidth, l + w) - Math.min(x, l), sameRow = Math.abs(Number(gsap.getProperty(pill, "y")) - t) < 4; const tl = gsap.timeline({ defaults: { overwrite: true } }); if (sameRow) tl.to(pill, { x: Math.min(x, l), width: far, duration: 0.18, ease: "power2.in" }); tl.to(pill, { ...end, duration: sameRow ? 0.42 : 0.5, ease: "power4.out" }); };
  if (first) requestAnimationFrame(go); else go();
};
const wait = (ms) => new Promise((r) => setTimeout(r, quiet() ? 0 : ms));

async function kvstore(box) {
  const { Disk, Process, Killed, records } = await engine("kvstore/disk.mjs");
  const wasm = await WebAssembly.compile(await (await fetch("/engine/kvstore/kvstore.wasm")).arrayBuffer());
  const disk = new Disk(), opt = { segmentBytes: 256 }; let p = await Process.start(wasm, disk, opt), dead = false, n = 0;
  const el = make("div", "kv"), form = make("form"), key = make("input", "line-in"), val = make("input", "line-in"), tape = make("div", "kv-disk"), free = make("p", "kv-free", "The next write goes here"), foot = make("div", "kv-foot"), say = make("p", "d-say"), kill = make("button", "kill", "Kill it");
  key.value = "city"; val.value = "Hyderabad"; key.maxLength = 18; val.maxLength = 30; key.setAttribute("aria-label", "Key"); val.setAttribute("aria-label", "Value"); say.setAttribute("aria-live", "polite"); kill.type = "button"; 
  const save = make("button", "key", "Write"); form.append(key, val, save); foot.append(kill, form); el.append(say, tape, foot); box.replaceChildren(el);
  const draw = (fresh) => {
    const all = disk.segments().flatMap((f) => { const b = disk.files.get(f), r = records(b), end = r.length ? r.at(-1).at + r.at(-1).size : 0; return [...r, ...(b.length > end ? [{ torn: true, size: b.length - end, raw: b.slice(end) }] : [])]; }), last = new Map(); all.forEach((r) => r.key && last.set(r.key, r));
    el.style.setProperty("--c", String(Math.min(22, all.length))); const t = new TextDecoder();
    tape.replaceChildren(...all.slice(-26).map((r) => {
      const d = make("div", "kv-b" + (r.torn ? " torn" : last.get(r.key) !== r ? " old" : "")), top = make("p"), len = r.torn && r.raw.length >= 16 ? new DataView(r.raw.buffer).getUint32(12, true) : 0; d.style.setProperty("--n", r.size);
      top.append(make("span", "", r.torn ? t.decode(r.raw.subarray(20, 20 + len)) : r.key), make("span", "", r.size + " B")); d.append(top, make("b", "", (r.torn ? t.decode(r.raw.subarray(20 + len)) : r.value) || "gone")); return d;
    }), free);
    const b = fresh && [...tape.children].at(-2); if (b && !quiet()) gsap.from(b, { scale: 0.7, opacity: 0, transformOrigin: "100% 50%", duration: 0.55, ease: "back.out(1.6)", clearProps: "all" });
  };
  for (const [k, v] of [["name", "Karthik"], ["mode", "draft"], ["lang", "Telugu"], ["mode", "fast"], ["role", "intern"], ["score", "130"], ["score", "131"]]) p.put(k, v);
  const tell = (b, t) => { say.replaceChildren(make("b", "", b), make("span", "", t)); };
  draw(false); if (!quiet()) gsap.from(tape.children, { clipPath: "inset(0 100% 0 0)", duration: 0.22, stagger: 0.09, ease: "steps(5)", clearProps: "clipPath" }); tell("Running.", "Every block is a record, as wide as its size in bytes. Write one, or pull the plug.");
  form.onsubmit = (e) => { e.preventDefault(); if (dead || !key.value) return; p.put(key.value, val.value); n++; draw(true); tell("Saved.", "The write was confirmed, so it has to survive a crash."); };
  const peek = { rows: () => disk.segments().flatMap((f) => records(disk.files.get(f)).map((r) => ({ ...r, file: f }))) };
  kill.onclick = async () => {
    const mine = document.activeElement === kill; kill.disabled = true;
    if (!dead) { const k = key.value || "city", v = val.value || "Hyderabad"; p.killAfter(20 + k.length + Math.max(1, Math.floor(v.length * 0.5))); try { p.put(k, v); } catch (e) { if (!(e instanceof Killed) && e?.name !== "Killed") throw e; } dead = true; el.classList.add("off"); save.disabled = true; draw(false); if (!quiet()) { gsap.fromTo(el, { x: -14 }, { x: 0, duration: 0.5, ease: "elastic.out(1.4,.25)" }); gsap.fromTo([...tape.children].reverse(), { opacity: 0.1, x: () => (Math.random() - 0.5) * 60 }, { opacity: 1, x: 0, duration: 0.42, ease: "steps(5)", stagger: 0.03, clearProps: "all" }); gsap.from(say.firstChild, { opacity: 0, duration: 0.3, ease: "steps(3)" }); } tell("Dead.", "Half a record reached the disk, and that write was never confirmed."); kill.textContent = "Restart"; }
    else { p = await Process.start(wasm, disk, opt); const s = p.stats(); dead = false; el.classList.remove("off"); save.disabled = false; draw(false); if (!quiet()) gsap.from([...tape.children], { filter: "brightness(2.6)", duration: 0.35, stagger: 0.05, clearProps: "filter" }); tell("Back.", `It found the torn write, cut off ${s.truncated} bytes, and lost nothing it had confirmed.`); kill.textContent = "Kill it"; }
    kill.disabled = false; if (mine) kill.focus({ preventScroll: true });
  }; return peek;
}

async function signoff(box) {
  /** @type {any} */ (globalThis).Buffer ??= { byteLength: (s) => new TextEncoder().encode(s).length };
  const [{ prepareCall }, { evaluatePolicy }, policy] = await Promise.all([engine("signoff/tools.mjs"), engine("signoff/policy.mjs"), json("/engine/signoff/policy.json")]);
  const WORD = { deny: "Blocked", approve: "On hold", allow: "Allowed" }, tools = { read_file: "path", refund_payment: "amount", run_command: "command", send_email: "to" };
  const el = make("div", "sg"), side = make("div", "sg-side"), list = make("div", "sg-list"), form = make("form", "sg-try"), pick = make("select", "line-in"), arg = make("input", "line-in"), view = make("div", "sg-view"); let calls = [], open = null;
  const judge = (tool, v) => {
    const a = tool === "refund_payment" ? { payment_id: "pay_QxT7a9LmN2", amount: /^\d+(\.\d+)?$/.test(v.trim()) ? Math.round(Number(v) * 100) : v, currency: "INR" } : tool === "send_email" ? { to: [v], subject: "Hello", body: "Our plans for next year" } : { [tools[tool]]: v };
    try { const c = prepareCall(tool, a), d = evaluatePolicy(policy, c.tool, { args: c.args, facts: c.facts, run: { calls: 1, denials: 0 }, projected: { amount: c.args.amount } }); return { tool, v, args: c.args, clean: true, effect: d.effect, reason: d.reason, rule: d.rules[0]?.id ?? "default" }; } catch (e) { return { tool, v, args: a, clean: false, effect: "deny", reason: e.message[0].toUpperCase() + e.message.slice(1) + ".", rule: null }; }
  };
  const word = (c) => c.by ?? WORD[c.effect], tag = (c) => make("span", "tag " + (c.by === "Approved" ? "allow" : c.by ? "deny" : c.effect), word(c));
  const rows = () => list.replaceChildren(...calls.map((c) => { const b = make("button", "sg-row"); b.type = "button"; b.setAttribute("aria-pressed", String(c === open)); const t = make("span"); t.append(make("b", "", c.tool), make("small", "", c.tool === "refund_payment" ? "₹" + c.v : c.v)); b.append(t, tag(c)); b.onclick = () => show(c); return b; }));
  const show = (c, stay) => {
    open = c; rows(); const top = make("div", "sg-top"), verdict = make("b", "sg-word " + tag(c).className.slice(4), word(c)), code = make("pre", "sg-code"), steps = make("ol", "sg-steps"), step = (h, t, k) => { const l = make("li", k), d = make("div"); d.append(make("b", "", h)); if (t) d.append(make("p", "", t)); l.append(d); steps.append(l); return d; };
    top.append(make("h3", "", { read_file: "Read a file", refund_payment: "Refund a payment", run_command: "Run a command", send_email: "Send an email" }[c.tool]), code); code.textContent = JSON.stringify(c.args, null, 1).replace(/\n\s*/g, " ");
    step(c.clean ? "Written in one plain form" : "Couldn’t be written in one plain form", c.clean ? "So the rule and the tool read the same thing." : c.reason, c.clean ? "allow" : "deny"); if (c.clean) step(`Checked against ${policy.rules.length} rules`, null, "allow").append(make("code", "", c.rule));
    const last = step({ deny: "Stopped", approve: c.by ? (c.by === "Approved" ? "You said yes" : "You said no") : "Waiting for a person", allow: "Free to run" }[c.effect], c.clean ? c.reason : "It was stopped before any rule was needed.", c.by === "Approved" ? "allow" : c.by ? "deny" : c.effect);
    if (c.effect === "approve" && !c.by) { const r = make("div", "sg-ask"), y = make("button", "key", "Approve"), n = make("button", "quiet", "Refuse"); y.type = n.type = "button"; y.onclick = () => { c.by = "Approved"; show(c, true); }; n.onclick = () => { c.by = "Refused"; show(c, true); }; r.append(y, n); last.append(r); }
    view.replaceChildren(top, steps, verdict); if (!quiet()) { if (!stay) { gsap.from(steps.children, { clipPath: "inset(-60% 100% -10% 0)", duration: 0.4, stagger: 0.32, ease: "none", clearProps: "clipPath" }); gsap.from(top.children, { opacity: 0, y: 26, duration: 0.55, stagger: 0.05, ease: "power4.out" }); } gsap.from(verdict, { opacity: 0, yPercent: 26, duration: 0.5, delay: stay ? 0 : 0.32 * steps.children.length, ease: "power4.out" }); }
  };
  for (const t of Object.keys(tools)) { const o = make("option", "", t); o.value = t; pick.append(o); } pick.setAttribute("aria-label", "Tool"); arg.setAttribute("aria-label", "What the agent asks for"); arg.placeholder = "Try your own, like ../../etc/passwd"; view.setAttribute("aria-live", "polite");
  const send = make("button", "key", "Send"); form.append(pick, arg, send); form.onsubmit = (e) => { e.preventDefault(); if (!arg.value.trim()) return; const c = judge(pick.value, arg.value); calls = [c, ...calls].slice(0, 6); arg.value = ""; show(c); };
  calls = [["read_file", "secrets/.env"], ["refund_payment", "5000"], ["run_command", "ls; rm -rf /"], ["send_email", "ceo@rival.com"], ["read_file", "workspace/../../etc/passwd"], ["read_file", "workspace/notes.txt"]].map(([t, v]) => judge(t, v));
  side.append(list, form); el.append(side, view); box.replaceChildren(el); show(calls[4]); return { policy, used: () => calls.map((c) => c.rule) };
}

async function footnote(box) {
  const [{ createPipeline }, docs] = await Promise.all([engine("footnote/pipeline.mjs"), json("/engine/footnote/docs.json")]); const pipe = createPipeline({ docs, llmTimeoutMs: 1 }), { chunkSections } = await engine("footnote/chunk.mjs"), sizes = new Map(); chunkSections(docs, { maxChars: 800 }).forEach((c) => sizes.set(c.file, (sizes.get(c.file) ?? 0) + 1));
  const asks = ["Are stack traces sent in production?", "How do I skip the remaining route callbacks?", "Who won the 2011 World Cup?", "How do I hash passwords in Express?"];
  const el = make("div", "fn"), form = make("form"), q = make("input", "line-in"), picks = make("div", "opts"), left = make("div", "fn-left"), page = make("div", "fn-page"); q.setAttribute("aria-label", "Your question"); q.maxLength = 200; left.setAttribute("aria-live", "polite");
  form.append(q, make("button", "key", "Ask")); const ask = make("div", "fn-ask"); ask.append(form, picks); el.append(ask, left, page); box.replaceChildren(el); const tidy = (t) => t.split("\n").slice(1).join(" ").replace(/```\w*/g, " ").replace(/<[^>]+>/g, " ").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[`*#]/g, "").replace(/\s+/g, " ").trim(), name = (f) => f.replace(/\.mdx?$/, "").replace("__", " / ").replace(/-/g, " ");
  const run = () => {
    if (!q.value.trim()) return; const { answer, stages } = pipe.trace(q.value), fused = stages.find((x) => x.id === "fused").results, id = answer.citations?.[0]?.id, hit = stages.flatMap((x) => x.results ?? []).find((r) => r.id === id) ?? fused[0], near = fused.slice(0, 4), most = near[0]?.score || 1;
    const a = make("p", "fn-a"), src = make("p", "d-say");
    if (answer.abstained) { a.textContent = "The docs don’t say."; src.textContent = answer.reason === "unknown_terms" ? "Your question uses words that never appear in them, so it won’t guess." : "Nothing in them matches closely enough, so it won’t guess."; } else { a.textContent = answer.text.replace(/`/g, ""); src.append("Copied word for word. ", make("b", "", `${Math.round(answer.coverage * 100)}%`), " of your question’s words are covered."); } el.style.setProperty("--l", String(a.textContent.length));
    const l = make("ul", "fn-near"); near.forEach((r) => { const i = make("li", r.id === id ? "on" : ""), bar = make("i"); bar.style.setProperty("--v", (r.score / most).toFixed(3)); const t = make("span", "", r.heading); i.append(t, make("small", "", name(r.file)), bar); l.append(i); });
    left.replaceChildren(a, src, make("h4", "", `Closest of ${pipe.chunkCount} passages`), l);
    const body = make("p"), text = tidy(hit?.text ?? ""), want = (answer.text ?? "").replace(/[`*]/g, "").replace(/\s+/g, " ").trim(), at = answer.abstained ? -1 : text.indexOf(want); let m = null; if (at >= 0) { m = make("mark", "", want); body.append(text.slice(0, at), m, text.slice(at + want.length)); } else body.textContent = text;
    const h = make("div", "fn-file"); h.append(make("span", "", name(hit?.file ?? "")), make("span", "", answer.abstained ? "Nearest page, not an answer" : "Source")); page.classList.toggle("off", !!answer.abstained); page.replaceChildren(h, make("h3", "", hit?.heading ?? ""), body);
    if (!quiet()) { gsap.from([...left.children, h, body], { y: 10, opacity: 0, duration: 0.45, stagger: 0.04, ease: "power3.out" }); gsap.from(a, { clipPath: "inset(-10% 100% -10% 0)", duration: 0.7, ease: "power3.inOut", clearProps: "clipPath" }); if (m) gsap.fromTo(m, { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: 0.9, delay: 0.25, ease: "power2.inOut" }); }
    if (m) page.scrollTop = Math.max(0, m.offsetTop - page.clientHeight * 0.42); else page.scrollTop = 0;
  };
  let typing = 0; const type = async (t) => { const me = ++typing; q.value = ""; for (let i = 2; i <= t.length + 1; i += 2) { await wait(26); if (me !== typing) return false; q.value = t.slice(0, i); } return me === typing; }; q.addEventListener("input", () => { typing++; });
  asks.forEach((t) => { const b = chip(t, async () => { press(picks, b); if (await type(t)) run(); }); picks.append(b); }); form.onsubmit = (e) => { e.preventDefault(); press(picks, null); run(); }; /** @type {any} */ (picks.querySelector("button")).click();
  return { docs, count: pipe.chunkCount, parts: (f) => sizes.get(f) ?? 0, ask: async (t) => { press(picks, null); if (await type(t)) run(); } };
}

async function tinygpt(box) {
  const [{ GPT }, { choices }, data] = await Promise.all([engine("tinygpt/gpt.mjs"), engine("tinygpt/poem.mjs"), json("/labs/tinygpt/model.json")]); const model = new GPT(data);
  const el = make("div", "tg"), line = make("p", "tg-line"), next = make("div", "tg-next"), bar = make("div", "tg-act"); line.setAttribute("aria-live", "polite"); el.append(line, next, bar); box.replaceChildren(el); let words = [], turn = 0;
  const ids = () => words.flatMap((w) => w.ids), done = () => /[.\n]$/.test(words.map((w) => w.text).join(""));
  const draw = () => {
    line.replaceChildren(); words.forEach((w) => { if (!/^\s/.test(w.text) && line.lastChild) line.lastChild.textContent += w.text.trim(); else line.append(make("span", "", w.text.trim())); }); el.style.setProperty("--l", String(line.textContent.length)); if (!done()) line.append(make("i")); const last = [...line.querySelectorAll("span")].at(-1); if (last && !quiet()) gsap.from(last, { opacity: 0, y: "0.35em", filter: "blur(12px)", duration: 0.55, ease: "power3.out" });
    if (done()) { next.replaceChildren(make("p", "d-say", "That’s a whole line, and nothing was sent to a server.")); return; }
    const near = choices(model, ids(), 0.8, 9), most = Math.max(...near.map((c) => c.p)); const orbs = near.map((c) => { const b = make("button", "orb", c.text.trim()); b.type = "button"; b.onclick = () => { turn++; if (quiet() || getComputedStyle(next).display !== "block") return add(c); next.querySelectorAll("button").forEach((o) => { /** @type {any} */ (o).disabled = true; }); gsap.to([...next.children].filter((o) => o !== b), { scale: 0, opacity: 0, duration: 0.26, stagger: 0.012, ease: "power2.in" }); const end = line.lastElementChild?.getBoundingClientRect(), me = b.getBoundingClientRect(); b.style.animation = "none"; gsap.to(b, { x: (end?.left ?? 0) - me.left, y: (end?.top ?? 0) + (end?.height ?? 0) / 2 - me.top - me.height / 2, scale: 0.45, opacity: 0, duration: 0.42, ease: "power3.in", onComplete: () => add(c) }); }; b.append(make("small", "", c.p > 0.99 ? "sure" : Math.max(1, Math.round(c.p * 100)) + "%")); return b; }); next.replaceChildren(...orbs);
    if (getComputedStyle(next).display !== "block") return; const W = next.clientWidth, H = next.clientHeight, S = Math.min(W, H), raw = near.map((c) => 0.62 + 0.38 * Math.sqrt(c.p / most)), fit = Math.sqrt((0.37 * W * H) / (Math.PI * raw.reduce((t, r) => t + r * r, 0))), set = [];
    near.forEach((c, i) => { const r = Math.min(S * 0.24, fit * raw[i]); let x = W * 0.5, y = H * 0.5; for (let k = 0; k < 2600; k++) { const a = k * 2.39996 + i, d = Math.sqrt(k) * S * 0.018; x = W * 0.49 + Math.cos(a) * d; y = H * 0.5 + Math.sin(a) * d * 1.2; if (x > r && x < W - r * 1.06 && y > r * 1.12 && y < H - r * 1.12 && set.every((o) => Math.hypot(o.x - x, o.y - y) > o.r + r + S * 0.03)) break; } set.push({ x, y, r }); orbs[i].style.cssText = `left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px;font-size:${Math.min(r * 0.42, (r * 3.1) / Math.max(4, c.text.trim().length))}px;--dy:${i % 2 ? 0.7 : -0.7};animation-delay:${-i * 1.3}s`; });
    if (!quiet()) gsap.from(orbs, { scale: 0, duration: 0.7, stagger: 0.035, ease: "back.out(1.5)", clearProps: "scale" });
  };
  const add = (c) => { words.push(c); draw(); }, start = () => { words = [{ ids: model.bpe.encode("the"), text: "the" }]; draw(); };
  const finish = async (most = 14) => { const me = ++turn; if (done()) start(); for (let i = 0; i < most && !done(); i++) { const c = choices(model, ids(), 0.8, 30); let r = Math.random() * c.reduce((t, x) => t + x.p, 0); add(c.find((x) => (r -= x.p) <= 0) ?? c[0]); await wait(420); if (me !== turn) return; } };
  const f = make("button", "key", "Let it finish"), a = make("button", "opt", "Start again"); f.type = a.type = "button"; f.onclick = () => finish(); a.onclick = () => { turn++; start(); }; bar.append(f, a); start();
  const dec = new TextDecoder(), say = (i) => { const b = model.bpe.vocab[i], t = dec.decode(new Uint8Array(b)); return b.length === 1 && (b[0] < 33 || b[0] > 126) ? (b[0] === 32 ? "space" : b[0].toString(16).padStart(2, "0")) : t.trim(); };
  return { ids, vocab: () => [...Array.from({ length: 256 }, (_, i) => i + 256), ...Array.from({ length: 256 }, (_, i) => i)].map((i) => [i, say(i)]) };
}

async function nanoscope(box) {
  const feats = await json("/engine/nanoscope.json"), show = (t) => t.replace(/â|€/g, "").replace(/œ/g, "“").replace(/™/g, "’").replace(/\s*\n\s*/g, " ").replace(/^·$/, " / ");
  const el = make("div", "ns"), picks = make("div", "opts"), rows = make("div", "ns-rows"), say = make("p", "d-say"); el.append(picks, rows, say); box.replaceChildren(el);
  const open = (f, b) => { press(picks, b); say.replaceChildren(`Switch ${f.id}, on for about 1 word in ${Math.round(1 / f.density)}. Brighter words switch it on harder. The names are mine; the model only has numbers.`); rows.replaceChildren(...f.examples.map((e) => { const r = make("div", "ns-r"), p = make("p"); e.t.slice(0, -1).forEach((t, i) => { const s = make("span", "", show(t)); s.style.setProperty("--v", Math.min(1, e.v[i] / f.max).toFixed(2)); p.append(s); }); r.append(p, make("b", "", show(e.t.at(-1)).trim())); return r; }));
    if (!quiet()) { gsap.from(rows.querySelectorAll("p"), { x: -60, opacity: 0, duration: 0.6, stagger: 0.04, ease: "power3.out" }); gsap.fromTo(rows.querySelectorAll("b"), { scale: 0, transformOrigin: "0% 50%" }, { scale: 1, duration: 0.6, stagger: 0.05, delay: 0.18, ease: "back.out(2)" }); gsap.from(rows.querySelectorAll("p span"), { backgroundColor: "#e8336c", duration: 0.7, stagger: { amount: 0.5, from: "random" }, clearProps: "backgroundColor" }); } };
  feats.forEach((f) => { const b = chip(f.name, () => open(f, b)); picks.append(b); }); /** @type {any} */ (picks.querySelector("button")).click();
  return { feats, show, open: (i) => /** @type {any} */ (picks.querySelectorAll("button")[i]).click() };
}

async function evalkit(box) {
  const [{ pairs, draws, interval }, rows] = await Promise.all([engine("evalkit/eval.mjs"), json("/labs/evalkit/express.json")]);
  /** @type {[string, string, string][]} */ const asks = [["Does search help?", "bm25-flan-t5-base", "flan-t5-base-closed-book"], ["Does a bigger model help?", "bm25-flan-t5-base", "bm25-flan-t5-small"], ["Is quoting enough?", "bm25-extractive", "bm25-flan-t5-base"]];
  const el = make("div", "ev"), picks = make("div", "opts"), cv = make("canvas"), say = make("p", "d-say ev-v"); say.setAttribute("aria-live", "polite"); cv.setAttribute("aria-hidden", "true"); el.append(picks, say, cv); box.replaceChildren(el); const cx = cv.getContext("2d"), look = getComputedStyle(el), ink = (n) => look.getPropertyValue(n).trim(); let run = 0, last = null;
  const pour = ([, a, b]) => {
    last = /** @type {[string, string, string]} */ (["", a, b]); const me = ++run, d = pairs(rows, a, b, "exact").map((p) => p.a - p.b), g = draws(d), all = Array.from({ length: 5000 }, () => g.next().value.gap), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; const k = Math.min(2, devicePixelRatio || 1); cv.width = W * k; cv.height = H * k;
    const at = all.map((x) => Math.round(x * d.length)), lo = Math.min(0, ...at) - 1, hi = Math.max(0, ...at) + 1, wide = W > 900, left = wide ? W * 0.3 : 0, cell = Math.min((W - left) / (hi - lo + 1), wide ? W * 0.05 : 64), x0 = W - cell * (hi - lo + 1), X = (i) => x0 + (i - lo + 0.5) * cell, count = new Map(); at.forEach((i) => count.set(i, (count.get(i) ?? 0) + 1)); const peak = Math.max(...count.values()); let s = 26, per = 1; const roof = wide ? H * 0.79 : H - 34; for (; s > 1.5; s -= 0.1) { per = Math.max(1, Math.floor((cell - 2) / s)); if (Math.ceil(peak / per) * s < roof) break; }
    const seen = new Map(), dots = at.map((i) => { const n = seen.get(i) ?? 0; seen.set(i, n + 1); return [X(i) + (n % per - (per - 1) / 2) * s, H - 28 - Math.floor(n / per) * s, i > 0 ? 1 : 0]; }), [l, h] = interval(all), gap = d.reduce((t, x) => t + x, 0) / d.length, pt = (x) => Math.round(Math.abs(x * 100));
    const paint = (t) => { cx.setTransform(k, 0, 0, k, 0, 0); cx.clearRect(0, 0, W, H); cx.fillStyle = ink("--fg"); const rise = wide ? H * 0.24 : 0; cx.fillRect(X(0) - 1, rise, 2, H - 30 - rise); cx.font = `500 ${wide ? Math.max(15, W / 100) : 15}px Host Grotesk,sans-serif`; cx.textAlign = "center"; cx.fillText("Level", X(0), H - 4); for (const up of [1, 0]) { cx.fillStyle = up ? ink("--ac") : ink("--bad"); cx.beginPath(); dots.forEach(([x, y, u], n) => { if (u !== up) return; const p = Math.max(0, Math.min(1, (t - n * 0.32) / 600)); if (!p) return; const yy = -8 + (y + 8) * p * p; cx.moveTo(x + s * 0.4, yy); cx.arc(x, yy, s * 0.4, 0, 7); }); cx.fill(); } };
    const end = () => say.replaceChildren(make("b", "", l > 0.0001 ? "Better. Not just luck." : h < -0.0001 ? "Worse. Not just bad luck." : "Could be luck."), l > 0.0001 ? `It leads by ${pt(gap)} points. 95% of redraws keep it ${pt(l)} to ${pt(h)} ahead.` : h < -0.0001 ? `It trails by ${pt(gap)} points. 95% of redraws leave it ${pt(h)} to ${pt(l)} behind.` : `It leads by ${pt(gap)} points, but ${at.filter((i) => i <= 0).length} of 5,000 redraws wiped that out.`);
    if (quiet()) { paint(1e6); end(); return; } say.replaceChildren(make("b", "", "Counting"), "Drawing the test again, with some questions picked twice and some not at all."); const t0 = performance.now(); const go = (t) => { if (me !== run) return; paint(t - t0); if (t - t0 < 2250) requestAnimationFrame(go); else end(); }; requestAnimationFrame(go);
  };
  asks.forEach((t) => { const b = chip(t[0], () => { press(picks, b); pour(t); }); picks.append(b); }); picks.append(chip("Again", () => last && pour(last))); await document.fonts.ready; /** @type {any} */ (picks.querySelector("button")).click();
  return { pair: () => { const [, a, b] = last ?? asks[0]; return { a, b, rows: pairs(rows, a, b, "exact").map((p) => ({ question: p.row.question, a: p.a, b: p.b })), names: { "bm25-flan-t5-base": "With search", "flan-t5-base-closed-book": "Without search", "bm25-flan-t5-small": "Smaller model", "bm25-extractive": "Quoting only" } }; } };
}

async function comeback(box) {
  const { diagnose, policyDecision } = await engine("comeback/core.mjs"); const why = [["Low balance", "Insufficient funds"], ["Bank timed out", "Issuer bank timed out"], ["Card expired", "Card expired"], ["Paid twice", "", { duplicate_suspected: true }], ["Disputed", "", { dispute_open: true }], ["No reason given", "Payment failed"]];
  const el = make("div", "cb"), left = make("div", "cb-in"), picks = make("div", "opts"), label = make("label"), amt = make("output", "amt"), slide = make("input"), ok = make("label", "agree"), tick = make("input"), out = make("div", "cb-out"); let yes = true, cause = why[0], was = "", stop = () => {};
  slide.type = "range"; slide.min = "0"; slide.max = "100"; slide.value = "46"; slide.setAttribute("aria-label", "Amount that failed"); label.append(amt, slide); tick.type = "checkbox"; tick.checked = true; tick.onchange = () => { yes = tick.checked; run(); }; ok.append(tick, "The customer agreed to be contacted"); out.setAttribute("aria-live", "polite");
  left.append(label, picks, ok); const state = make("span", "tag"), head = make("h3"), said = make("p", "d-say"), meter = make("div", "cb-sure"), bar = make("i"), pct = make("b"), proof = make("p", "d-say"); meter.append(bar); const line = make("div", "cb-line"); line.append(make("span", "", "How sure it is"), pct); out.append(state, head, said, line, meter, proof); el.append(left, out); box.replaceChildren(el);
  const run = () => {
    const raw = 100 * 10 ** (Number(slide.value) / 100 * 4), rs = raw > 1e4 ? Math.round(raw / 1000) * 1000 : Math.round(raw / 50) * 50; slide.style.setProperty("--p", slide.value + "%"); amt.textContent = "₹" + rs.toLocaleString("en-IN"); el.style.setProperty("--l", String(amt.textContent.length));
    const ev = { amount: rs * 100, error_description: cause[1], customer_opted_in: yes, .../** @type {any} */ (cause[2] ?? {}) }, d = diagnose(ev), p = policyDecision(ev, d), ask = p.status === "approval_required", text = ask ? d.recommended_action : "Leave it to a person"; state.className = "tag " + (ask ? "approve" : "deny"); state.textContent = ask ? "Waiting for approval" : "Held"; head.textContent = text.replace(/-/g, "\u2011"); said.textContent = p.reason; pct.textContent = Math.round(d.confidence * 100) + "%"; bar.style.setProperty("--v", String(d.confidence)); proof.replaceChildren("Because of: ", make("b", "", d.evidence.join(", ")));
    if (!quiet() && was !== text) gsap.fromTo([state, head, said], { rotationX: -70, transformPerspective: 900, transformOrigin: "50% 0%", opacity: 0 }, { rotationX: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: "power4.out", overwrite: true }); was = text;
  };
  slide.oninput = run; why.forEach((w) => { const b = chip(w[0], () => { cause = w; press(picks, b); run(); }); picks.append(b); }); /** @type {any} */ (picks.querySelector("button")).click();
  if (!quiet()) { const o = { v: 0 }; const up = gsap.to(o, { v: 46, duration: 1.5, ease: "power3.inOut", onUpdate: () => { slide.value = String(o.v); run(); } }); slide.addEventListener("pointerdown", () => up.kill(), { once: true }); slide.addEventListener("keydown", () => up.kill(), { once: true }); stop = () => up.kill(); }
  const queue = [["Mira Patel", 12499, 1], ["Aarav Mehta", 8999, 0], ["Nora Collective", 7800, 3], ["Kabir Shah", 4999, 2], ["Leela Rao", 18499, 1], ["Studio Nine", 64000, 4], ["Ishaan Roy", 1250, 5], ["Tara Foods", 32500, 0]].map(([who, rs, i]) => ({ who, rs, i, said: why[i][0] }));
  return { queue, judge: (q) => { const ev = { amount: q.rs * 100, error_description: why[q.i][1], customer_opted_in: true, .../** @type {any} */ (why[q.i][2] ?? {}) }, d = diagnose(ev), p = policyDecision(ev, d); return { sure: d.confidence, ask: p.status === "approval_required" }; }, load: (q) => { stop(); slide.value = String((Math.log10(q.rs / 100) / 4) * 100); tick.checked = yes = true; /** @type {any} */ (picks.querySelectorAll("button")[q.i]).click(); amt.textContent = "₹" + q.rs.toLocaleString("en-IN"); el.style.setProperty("--l", String(amt.textContent.length)); } };
}

async function dogear(box) {
  const { readOwnerAndDue } = await engine("dogear/actionItems.mjs"), el = make("div", "dg"), page = make("div", "dg-page"), side = make("div", "dg-side"), list = make("ul"), left = make("b"), top = make("h4", "", "To do"); top.append(left); side.setAttribute("aria-live", "polite"); side.append(top, make("p", "dg-none", "Fold a line on the left. It lands here with the person and the day already read from it."), list); page.append(make("i", "dg-ear"), make("h3", "", "Monday sync")); el.append(page, side); box.replaceChildren(el);
  const lines = ["Priya will redesign the sign-up page by Friday", "Pricing stays free until January", "Arjun to fix slow photo uploads by tomorrow", "The beta opens on 28 November", ""].map((text) => ({ text, on: false, done: false }));
  const count = () => { left.textContent = String(lines.filter((l) => l.on && !l.done).length); el.classList.toggle("has", lines.some((l) => l.on)); };
  lines.forEach((l, n) => {
    const r = make("div", "dg-l"), t = make("input"), f = make("button", "dg-f", "Fold"); let card = null; /** @type {any} */ (l).card = () => card; t.value = l.text; t.maxLength = 60; t.placeholder = "Write a line"; t.setAttribute("aria-label", "Line " + (n + 1)); f.type = "button";
    const fill = () => { if (!card) return; const { assignee, due } = readOwnerAndDue(l.text); card.querySelector("p").textContent = l.text; card.querySelector("div").replaceChildren(make("span", "", assignee || "You"), make("span", "", due || "No date")); };
    const fold = (on) => {
      l.on = on; l.done = false; r.classList.toggle("on", on); r.classList.remove("done"); f.textContent = on ? "Folded" : "Fold"; f.setAttribute("aria-pressed", String(on));
      if (on) { card = make("li"); const c = make("button", "dg-c"); c.type = "button"; c.setAttribute("aria-label", "Done"); const me = card; c.onclick = () => { l.done = !l.done; me.classList.toggle("done", l.done); r.classList.toggle("done", l.done); c.setAttribute("aria-pressed", String(l.done)); count(); }; card.append(c, make("p"), make("div")); fill(); list.append(card); if (!quiet()) gsap.from(card, { x: -420, rotation: -9, rotationY: 65, transformPerspective: 1200, transformOrigin: "0% 50%", duration: 0.9, ease: "back.out(1.25)", clearProps: "all" }); } else { card?.remove(); card = null; } count();
    };
    f.onclick = () => { if (l.text.trim()) fold(!l.on); else t.focus(); }; t.oninput = () => { l.text = t.value; if (l.on && !l.text.trim()) fold(false); else fill(); }; t.onkeydown = (e) => { if (e.key === "Enter") f.click(); }; r.append(t, f); page.append(r);
    if (n === 0 || n === 2) { if (quiet()) fold(true); else { gsap.from(r, { xPercent: -14, opacity: 0, duration: 0.7, delay: 0.08 * n, ease: "power4.out", clearProps: "transform,opacity" }); setTimeout(() => { if (!l.on) fold(true); }, 750 + n * 330); } } else if (!quiet()) gsap.from(r, { xPercent: -14, opacity: 0, duration: 0.7, delay: 0.08 * n, ease: "power4.out", clearProps: "transform,opacity" });
  }); count();
  return { lines, read: readOwnerAndDue, toggle: (l) => /** @type {any} */ (l.card()?.querySelector(".dg-c"))?.click() };
}
export const demos = { kvstore, signoff, footnote, tinygpt, nanoscope, evalkit, comeback, dogear };
