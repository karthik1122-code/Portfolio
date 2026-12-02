/* Portfolio v5: ask my work, product rows, case studies, a live eval, and a page meter. Plain JavaScript. */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- case-study data (from the case studies I wrote for v4; index 0..4 = CogniSpace, RecoverFlow, DocuMind, AgentGate, SpendLog) ---------- */
const CASE=[
 {sum:'A notes, docs and sprint workspace with a block editor and an AI Copilot that edits the page you are on.',bul:['TipTap block editor with a “/” menu, toggles, to-dos and a selection toolbar. Copilot improves or summarizes selected text.','Gemini responses stream to the page over SSE. You review before inserting, can stop mid-stream, and can undo an insert.','Autosave only says “Saved” once the server confirms. Offline edits retry with backoff, and a version check offers “keep mine” or “load theirs” on conflict.','Version history with one-click restore, undo for deletes, a ⌘K command palette and a drag-and-drop sprint board.','Express 5 and MongoDB Atlas, JWT in an httpOnly cookie, rate limits and sanitized AI output. No real-time multiplayer yet.'],stack:'React 19 · TipTap · Framer Motion · Express 5 · MongoDB · Gemini · SSE',flows:[{t:'Autosave',s:['Editor change','Merge pending edits per page','PATCH with baseVersion','409 on mismatch: keep mine or load theirs','Saved only after the server confirms']},{t:'Copilot',s:['Selected text or prompt','POST /api/ai/transform','Gemini tokens stream back over SSE','Review panel (Stop available)','Insert, with undo']}],repo:'https://github.com/karthik1122-code/cognispace',demo:'https://cognispace-sigma.vercel.app'},
 {sum:'Policy-first AI revenue recovery for failed Razorpay payments, built to the Razorpay AI Buildathon brief (Track 03). I built it for practice and did not enter the buildathon.',bul:['The AI proposes a diagnosis, a deterministic policy layer decides what is allowed, and a human approves one bounded action. No automatic charge, refund or retry.','Policy codes: NO_CONSENT, HIGH_VALUE_REVIEW, EXCEPTION_QUEUE, LOW_CONFIDENCE, HUMAN_GATE.','Verifies X-Razorpay-Signature HMACs, rejects forged webhooks and processes each event once.','Hash-chained audit log that visibly breaks if history is edited, plus consent-safe English and Hinglish message drafts.','Postgres store: the idempotency key, event and audit record commit in one transaction, tested with 200 simultaneous deliveries producing one record. 47-case hard evaluation set: 72.3% to 97.9% after fixing what it found, 0 unsafe actions (measured on the cases used to fix the rules, so a regression gate, not live accuracy). 49 tests and CI, plus accounts with viewer, approver and admin roles. Demo data is synthetic and Razorpay is Test Mode only.'],stack:'Node 22 · HMAC webhooks · Policy engine · Hash-chained audit log',flows:[{t:'A failed payment',s:['Razorpay webhook arrives','Verify the signature (forged = 401)','Diagnose the cause with evidence','Policy decides: allow, hold or review','Human approves one bounded action','Decision sealed in the audit chain']}],repo:'https://github.com/karthik1122-code/recoverflow',demo:'https://recoverflow-0qjg.onrender.com'},
 {sum:'Question answering over the Express 5 docs, built evaluation-first: the 50-question test set and the metrics came before the pipeline, so each design choice is measured.',bul:['Section-aware chunking, stemmed BM25, a local LSA index fused with RRF, and a reranker. At the same context size, heading-based chunks beat fixed windows (recall@1 65.7% vs 51.4%).','Best local pipeline: recall@1 71.4%, recall@3 85.7%, recall@5 91.4% on 35 answerable questions I wrote myself. Differences of one or two questions are noise.','Extractive mode refused all 15 unanswerable questions (0 false answers) but answered only 29% of answerable ones correctly. Safe and conservative, not smart, and the README says so.','Two paraphrase questions are missed by every local method. Gemini embeddings and LLM answers are written and tested against mocks, with their numbers marked pending until run with a key.','Streaming chat UI over SSE, request limits and CSP. You can also index your own documents in memory and ask them the same way. 25 tests, including gates that fail if an unanswerable question is ever answered.'],stack:'Node 22 · BM25 · LSA · RRF · SSE · Evaluation harness',flows:[{t:'A question',s:['Question arrives','Stemmed BM25 and LSA each rank passages','RRF fuses the rankings','Reranker orders the top passages','Answer is the best-matching sentence, with citation','Or a refusal if coverage is too low']}],demo:'https://documind-opal-alpha.vercel.app',repo:'https://github.com/karthik1122-code/documind'},
 {sum:'A policy gate and approval runtime for AI agent tool calls. The agents are scripted and the world is simulated; the gate is the product.',bul:['Canonicalises each call before judging it (decodes paths, folds case), so the policy judges exactly what runs. Default deny.','Approval is bound to the hash of one exact call, needs a different person than the actor, expires, and is re-checked against policy at execution.','Event-sourced runs in a hash-chained log with optimistic concurrency, so a run can resume after a restart and executes effectively once.','Adversarial suite of 56 cases: 44 attacks (37 denied, 7 held for a human, 0 executed) and 12 legitimate calls (0 wrongly denied). I wrote both the policy and the attacks.','Per-user accounts with viewer, approver and admin roles: the approver in the log is the signed-in user, not a name the browser sends. 70 tests, and 15 hand-applied bugs were each caught by at least one test. No LLM planner yet, so nothing here measures a real model’s injection resistance.'],stack:'Node 22 · Policy engine · Event sourcing · Postgres · Hash chain',flows:[{t:'A tool call',s:['Agent proposes a call','Canonicalise and compute facts','Policy: allow, approve or deny','Human approves that exact call hash','Policy re-checked, executed once','Every step sealed in the chain']}],demo:'https://agentgate-lake.vercel.app',repo:'https://github.com/karthik1122-code/agentgate'},
 {sum:'A small expense tracker with accounts, monthly budgets and a six-month chart, built to be explained end to end: every route, query and test is something I can walk through.',bul:['React dashboard with a monthly total, change versus last month, budget bar, six-month chart and category breakdown, plus a landing page.','Search runs on the server across all months with a debounced input, and results are paged (page and limit, capped at 50).','Sign-up and login with bcrypt-hashed passwords and a JWT in an httpOnly cookie. Failed logins are rate limited (5 per 15 minutes per IP and email) and responses carry security headers.','Every query is scoped to the logged-in user. Undo restores a deleted expense with its original date, and CSV export neutralises spreadsheet formulas.','13 automated tests run against an app factory that takes injected models, so the API is tested without a database.'],stack:'React 19 · Vite · Express 5 · Mongoose · MongoDB Atlas · JWT · Render',flows:[{t:'Log in',s:['POST /api/login','Rate limiter checks failures','bcrypt compare','JWT set in an httpOnly cookie','Every later request is scoped to that user']},{t:'Monthly summary',s:['GET /api/summary?month','Query only that user, that month','Totals, categories, daily average','Six-month history','React redraws the cards and chart']}],repo:'https://github.com/karthik1122-code/spendlog',demo:'https://spendlog-e525.onrender.com'}];
const CS2=[
 {p:'Notes, docs and tasks live in different tools, and most AI features paste text into your page without asking.',d:'AI output never lands straight on the page. It streams into a review panel you can stop, then you insert it, and you can undo that. Autosave only says Saved after the server confirms, and a version check turns a conflict into a choice instead of a silent overwrite.',r:'Live on Vercel. Block editor, Copilot, version history with restore, a ⌘K palette and a sprint board. The bundle is code-split, so the landing page loads without the editor.',x:'Add real-time collaboration: two tabs on one page are settled by the version check today, not merged live. And the Copilot’s answers are not measured against a test set the way DocuMind’s are.'},
 {p:'A failed payment is lost revenue, but letting an AI refund, retry or message customers on its own is a risk nobody should take with money.',d:'The AI only proposes a diagnosis. A deterministic policy layer decides what is allowed, and a human approves one bounded action. Each webhook is processed once: the idempotency key, the event and the audit record commit in a single transaction.',r:'On 47 hard messages, diagnosis accuracy went from 72.3% to 97.9% after fixing what the first run exposed, with 0 unsafe actions. 200 simultaneous deliveries produced one record. 49 tests and CI. Razorpay Test Mode only.',x:'I tuned the rules on the same 47 cases, so 97.9% is a regression gate, not live accuracy. Next is a held-out set from real test-mode traffic, and measuring the Gemini diagnosis path, which I have not done yet.'},
 {p:'RAG demos rarely show whether they work. Without a test set, every change just feels like an improvement.',d:'Write the 50-question test set and the metrics first, then build. Chunk by heading, fuse stemmed BM25 with a local LSA index, rerank, and refuse when coverage is too low instead of guessing.',r:'Recall@1 was 65.7% with heading chunks against 51.4% with fixed windows, and the best pipeline reached recall@3 of 85.7%. It refused all 15 unanswerable questions but answered only 29% of the answerable ones correctly. 25 tests.',x:'I wrote the questions and tuned the thresholds on the Express docs, so these numbers will not transfer unchanged. The Gemini embedding and answer paths are written and tested against mocks; their numbers stay pending until I run them with a key.'},
 {p:'Agents that call tools can be talked into harmful actions by text they read. The safety check cannot live in the prompt.',d:'A default-deny policy engine judges the canonical form of each call, so spelling tricks do not get through. Approval is bound to the hash of one exact call, needs a different person than the actor, expires, and is re-checked at execution. Every step goes into a hash-chained log.',r:'The adversarial suite has 44 attacks (37 denied, 7 held for a human, 0 executed) and 12 legitimate calls (0 wrongly denied). 70 tests, and 15 hand-applied bugs were each caught by at least one test. With accounts on, the approver in the log is the signed-in user.',x:'I wrote both the policy and the attacks, and the agents are scripted, so this says nothing about how a real model resists injection. Next are an LLM planner and attacks from an outside list. The sandbox on the main page runs the real engine.'},
 {p:'Expense apps get cluttered fast, and most beginner versions only work for one user on one screen of data.',d:'Keep the scope small and make it correct: accounts, a user id on every query, filtering and paging on the server, and a pure summary function that is easy to test.',r:'Live on Render with MongoDB Atlas. 13 automated tests pass. The free plan sleeps when idle, so the first load can take about 30 seconds.',x:'Add recurring expenses and per-category budgets, and measure the API under load. Today it is tested for correctness, not for traffic.'}];
const ARCH=[
 {n:[['ed',0,1,'Editor','TipTap blocks'],['as',1,0,'Autosave','PATCH + baseVersion'],['db',2,0,'MongoDB','version check'],['sv',3,1,'Saved','only after server ok'],['cf',3,0,'Keep mine / theirs','you choose','hum'],['cp',1,2,'Copilot','selected text'],['sse',2,2,'Gemini over SSE','tokens stream'],['rv',3,2,'Review panel','stop any time','hum'],['in',4,2,'Insert + undo','you stay in control']],e:[['ed','as'],['ed','cp'],['as','db'],['db','sv','200'],['db','cf','409'],['cp','sse'],['sse','rv'],['rv','in']]},
 {n:[['hk',0,1,'Webhook','from Razorpay'],['vf',1,1,'Verify HMAC','signature check'],['rj',1,0,'Reject 401','forged = dropped','stp'],['st',2,1,'Dedupe + store','one transaction'],['dx',3,1,'Diagnose','AI proposes a cause'],['po',4,1,'Policy','allow, hold or review','key'],['hu',5,1,'Human approves','one bounded action','hum'],['ex',5,0,'Exception queue','low confidence'],['au',5,2,'Audit chain','hash-linked log']],e:[['hk','vf'],['vf','rj','forged'],['vf','st','valid'],['st','dx'],['dx','po'],['po','hu','allowed'],['po','ex','hold'],['hu','au']]},
 {n:[['q',0,1,'Question','from the user'],['bm',1,0,'BM25','stemmed keywords'],['ls',1,2,'LSA','local semantic index'],['rf',2,1,'RRF fusion','merge two rankings','key'],['rr',3,1,'Reranker','orders top passages'],['an',4,0,'Cited answer','best sentence'],['rs',4,2,'Refusal','docs do not cover it','stp']],e:[['q','bm'],['q','ls'],['bm','rf'],['ls','rf'],['rf','rr'],['rr','an','covered'],['rr','rs','not covered']]},
 {n:[['ag',0,1,'Agent','proposes a call'],['cn',1,1,'Canonicalise','decode, fold, judge'],['po',2,1,'Policy engine','default deny','key'],['dn',3,0,'Denied','never runs','stp'],['ap',3,1,'Approval queue','bound to call hash','hum'],['ex',3,2,'Executor','once, re-checked'],['lg',4,2,'Hash-chained log','every step sealed']],e:[['ag','cn'],['cn','po'],['po','dn','deny'],['po','ap','approve'],['po','ex','allow'],['ap','ex','human ok'],['ex','lg']]},
 {n:[['ui',0,1,'React app','debounced search'],['rl',1,0,'Rate limit','5 fails per 15 min','stp'],['au',1,1,'JWT cookie','httpOnly, per user','key'],['q',2,1,'Scoped query','user id on filters'],['db',3,1,'MongoDB','{user, date} index'],['sm',3,0,'Summary','totals, 6 months'],['pg',3,2,'Paged list','page, limit up to 50']],e:[['ui','rl','login'],['ui','au'],['au','q'],['q','db'],['q','sm'],['q','pg']]}];

/* Lighter has no v4 case study; this one is written from the product as shipped. */
CASE.push({sum:'A Chrome extension for people who use AI chat every day: folders, a prompt library, one-click export and a usage-limit meter inside ChatGPT, Claude, Gemini, DeepSeek, Perplexity, Grok and Copilot.',bul:['One sidebar that works the same way across seven AI chat sites, so habits carry over between tools.','Folders and a prompt library for people with hundreds of chats, plus one-click export of any conversation.','A usage meter that warns before you hit a plan limit, instead of after.','Shipped and maintained solo: features, Chrome Web Store releases (v1.3.0), payments and the website at uselighter.app.'],stack:'Chrome Extension (Manifest V3) · JavaScript · Web Store releases · uselighter.app',flows:[{t:'Using it',s:['Open any of 7 AI chat sites','Lighter adds its sidebar','Sort chats into folders, reuse prompts','Export a chat in one click','Meter warns before the limit']}],demo:'https://uselighter.app'});
CS2.push({p:'Heavy AI chat users lose good conversations in long lists, retype the same prompts, and hit usage limits with no warning.',d:'Add the missing tools inside the sites people already use instead of building one more chat app, and make them behave the same on every site.',r:'Live on the Chrome Web Store at v1.3.0, supporting seven AI chat sites, with its own site at uselighter.app.',x:'Talk to users before adding features. I built a lot before learning which one people actually want, and that is what I am measuring now.'});
ARCH.push(null);

/* ---------- product rows: order chosen for AI/ML roles ---------- */
const P = [
 { i: 2, slug: 'documind', name: 'DocuMind', tag: 'Evaluation-first RAG', one: 'Ask the Express 5 docs a question. It answers with the exact sentence, highlights it on the page, and says so when the docs do not cover it.', num: '91.4%', numl: 'recall@5 on 35 questions, 15 of 15 out-of-scope questions refused', stack: 'Node · BM25 · LSA · RRF · reranker · SSE', live: 'https://documind-opal-alpha.vercel.app', code: 'https://github.com/karthik1122-code/documind', vid: 'documind' },
 { i: 3, slug: 'agentgate', name: 'AgentGate', tag: 'AI agent safety', one: 'A policy gate for AI agent tool calls. Safe calls run, risky ones wait for a different human, and every step is sealed in a hash-chained log.', num: '0 of 44', numl: 'attacks executed: 37 denied, 7 held for a human, 0 legitimate calls lost', stack: 'Node · policy engine · event sourcing · Postgres', live: 'https://agentgate-lake.vercel.app', code: 'https://github.com/karthik1122-code/agentgate', vid: 'agentgate' },
 { i: 0, slug: 'cognispace', name: 'CogniSpace', tag: 'LLM product', one: 'An AI workspace that turns meeting notes into tracked tasks and answers questions across every page, with links back to the source.', num: '54', numl: 'automated tests in CI: 45 server, 9 browser', stack: 'React · TipTap · Express 5 · MongoDB · Gemini · SSE', live: 'https://cognispace-sigma.vercel.app', code: 'https://github.com/karthik1122-code/cognispace', vid: 'cognispace' },
 { i: 5, slug: 'lighter', name: 'Lighter', tag: 'Shipped product', one: 'A Chrome extension for people who live in AI chat: folders, a prompt library, export and a usage meter across seven AI sites.', num: '7', numl: 'AI chat sites supported, live on the Chrome Web Store', stack: 'Chrome extension · JavaScript · uselighter.app', live: 'https://uselighter.app', code: null, vid: null },
 { i: 1, slug: 'recoverflow', name: 'RecoverFlow', tag: 'Payments + AI', one: 'Recovers failed Razorpay payments. The AI proposes a diagnosis, policy decides what is allowed, and a human approves one bounded action.', num: '97.9%', numl: 'diagnosis on 47 hard cases with 0 unsafe actions (a regression gate)', stack: 'Node · HMAC webhooks · Postgres · audit chain', live: 'https://recoverflow-0qjg.onrender.com', code: 'https://github.com/karthik1122-code/recoverflow', vid: 'recoverflow' },
 { i: 4, slug: 'spendlog', name: 'SpendLog', tag: 'Full-stack', one: 'A pocket ledger for students: log a spend in two seconds, set a monthly budget, search every month, export to CSV.', num: '23', numl: 'server tests, plus browser tests for the full journey', stack: 'React · Express 5 · MongoDB · JWT · Render', live: 'https://spendlog-e525.onrender.com', code: 'https://github.com/karthik1122-code/spendlog', vid: null, img: 'assets/p4.webp' }
];
const SLUGS = P.map(p => p.slug);
const lighterArt = `<div class="lt" aria-hidden="true"><div class="lt-chat"><div class="lt-b u">Summarise this thread into three action items</div><div class="lt-b a">1. Ship the beta landing page by Friday<br>2. Fix the signup email<br>3. Book user calls</div><div class="lt-b u">Save that prompt</div></div><div class="lt-side"><div class="lt-logo"><i></i>Lighter</div><div class="lt-f"><b>Work</b><span>24</span></div><div class="lt-f"><b>College</b><span>11</span></div><div class="lt-f"><b>Prompts</b><span>8</span></div><div class="lt-m"><div class="t"><span>Usage today</span><span>72%</span></div><div class="bar"><i></i></div></div></div></div>`;
function media(p) {
  if (p.slug === 'lighter') return `<div class="media">${lighterArt}<span class="lbl mono" style="top:auto;bottom:14px"><i></i>Live on the Web Store</span></div>`;
  if (p.vid && !RM) return `<div class="media"><video muted loop playsinline preload="none" poster="assets/loop-${p.vid}.webp" aria-label="${p.name}, short silent demo"><source src="assets/loop-${p.vid}.webm" type="video/webm"><source src="assets/loop-${p.vid}.mp4" type="video/mp4"></video><span class="lbl mono"><i></i>Live</span></div>`;
  const src = p.vid ? `assets/loop-${p.vid}.webp` : p.img;
  return `<div class="media"><img src="${src}" alt="Screenshot of ${p.name}" loading="lazy" width="1100" height="688"><span class="lbl mono"><i></i>Live</span></div>`;
}
$('#prods').innerHTML = P.map(p => `<article class="prod rv" id="p-${p.slug}">
  <div><p class="tag mono"><span class="dot" aria-hidden="true"></span>${p.tag}</p><h3 class="wide">${p.name}</h3><p class="one">${p.one}</p>
  <div class="num"><b>${p.num}</b><span>${p.numl}</span></div><p class="stack mono">${p.stack}</p>
  <div class="acts"><a class="btn fill" href="#/work/${p.slug}">Case study</a><a class="btn" href="${p.live}" target="_blank" rel="noopener">Try it live</a>${p.code ? `<a class="btn" href="${p.code}" target="_blank" rel="noopener">Code</a>` : ''}</div></div>
  ${media(p)}</article>`).join('');

/* Demo loops play only while on screen. */
const vio = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { v.play().catch(() => {}); } else v.pause(); }), { threshold: .35 });
$$('#prods video').forEach(v => vio.observe(v));

/* ---------- case studies ---------- */
function arch(a){const W=168,H=62,GX=256,GY=100,P=22;const N=a.n.map(([id,c,r,t,s,k])=>({id,c,r,t,s,k:k||'',x:P+c*GX,y:P+r*GY}));const by={};N.forEach(n=>by[n.id]=n);
 const cols=Math.max(...N.map(n=>n.c))+1,rows=Math.max(...N.map(n=>n.r))+1,vw=P*2+(cols-1)*GX+W,vh=P*2+(rows-1)*GY+H;
 const E=a.e.map(([f,t,l])=>{const A=by[f],B=by[t];let d,lx,ly;
  if(A.c===B.c){const dn=B.y>A.y,x=A.x+W/2,y1=dn?A.y+H:A.y,y2=dn?B.y-3:B.y+H+3;d=`M${x} ${y1}L${x} ${y2}`;lx=x+8;ly=(y1+y2)/2}
  else{const x1=A.x+W,y1=A.y+H/2,x2=B.x-3,y2=B.y+H/2,mx=(x1+x2)/2;d=`M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;lx=mx;ly=(y1+y2)/2-6}
  return `<path d="${d}" marker-end="url(#ah)"/>`+(l?`<text class="el" x="${lx}" y="${ly}" ${A.c===B.c?'':'text-anchor="middle"'}>${l}</text>`:'')}).join('');
 const nodes=N.map(n=>`<g class="${n.k}"><rect x="${n.x}" y="${n.y}" width="${W}" height="${H}" rx="14"/><text x="${n.x+14}" y="${n.y+27}">${n.t}</text><text class="sb" x="${n.x+14}" y="${n.y+46}">${n.s}</text></g>`).join('');
 return `<svg class="an" viewBox="0 0 ${vw} ${vh}" role="img" aria-label="Architecture: ${N.map(n=>n.t).join(', ')}"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ah" style="stroke:none;animation:none;stroke-dasharray:none"/></marker></defs>${E}${nodes}</svg>`}
const cs = $('#cs'), csBody = $('#cs-body');
let curCase = null, lastFocus = null;
function flowsHTML(f) { return (f || []).map(x => `<div class="flow"><b>${x.t}</b>${x.s.map(s => `<span>${s}</span>`).join('')}</div>`).join(''); }
function caseHTML(p) {
  const c = CASE[p.i], k = CS2[p.i], a = ARCH[p.i], idx = P.indexOf(p), nx = P[(idx + 1) % P.length];
  const walk = p.vid && p.slug !== 'spendlog';
  const fig = walk ? `<figure class="cs-shot"><video controls playsinline preload="none" poster="assets/walk-${p.vid}.webp" width="1920" height="1080" aria-label="Narrated walkthrough of ${p.name}"><source src="assets/walk-${p.vid}.webm" type="video/webm"><source src="assets/walk-${p.vid}.mp4" type="video/mp4"></video><figcaption class="mono">Narrated walkthrough of the live app, about a minute. Press play for sound.</figcaption></figure>`
    : p.slug === 'lighter' ? `<figure class="cs-shot"><div class="media" style="border:0;border-radius:0">${lighterArt}</div><figcaption class="mono">Drawn from the product: the sidebar, folders and usage meter.</figcaption></figure>`
    : `<figure class="cs-shot"><img src="${p.img}" alt="Screenshot of ${p.name}" width="1100" height="688" loading="lazy"><figcaption class="mono">Screenshot of the dashboard with sample data.</figcaption></figure>`;
  return `<div class="cs-in"><p class="mono" style="color:var(--mute)">${p.tag}</p><h2 class="wide" id="cs-h">${p.name}</h2><p class="cs-sum">${c.sum}</p><p class="mono" style="color:var(--mute)">${c.stack}</p>
  <div class="cs-lk"><a class="btn fill" href="${p.live}" target="_blank" rel="noopener">Try it live</a>${p.code ? `<a class="btn" href="${p.code}" target="_blank" rel="noopener">View code</a>` : ''}</div>
  ${fig}
  <div class="cs4"><div><span class="mono">The problem</span><p>${k.p}</p></div><div><span class="mono">The decision</span><p>${k.d}</p></div><div><span class="mono">The result</span><p>${k.r}</p></div><div><span class="mono">What I would do differently</span><p>${k.x}</p></div></div>
  ${a ? `<h3>Architecture</h3><div class="arch" tabindex="0" role="region" aria-label="Architecture diagram, scrolls sideways on small screens">${arch(a)}</div>` : ''}
  <h3>What is in it</h3><ul>${c.bul.map(b => `<li>${b}</li>`).join('')}</ul>
  ${(c.flows || []).length ? `<h3>How it works</h3><div class="flows">${flowsHTML(c.flows)}</div>` : ''}
  <a class="cs-nx" href="#/work/${nx.slug}"><small class="mono">Next</small><b class="wide">${nx.name}</b></a></div>`;
}
function openCase(slug) {
  const p = P.find(x => x.slug === slug); if (!p) return;
  if (!curCase) lastFocus = document.activeElement;
  curCase = slug; csBody.innerHTML = caseHTML(p); $('#cs-crumb').textContent = 'Work / ' + p.name;
  cs.classList.add('on'); cs.setAttribute('aria-hidden', 'false'); cs.scrollTop = 0; document.body.classList.add('lock');
  document.title = p.name + ' · Karthik Uppari'; setTimeout(() => $('#cs-x').focus(), 60);
}
function closeCase(push) {
  if (!curCase) return; curCase = null; cs.classList.remove('on'); cs.setAttribute('aria-hidden', 'true'); document.body.classList.remove('lock');
  document.title = 'Karthik Uppari: AI/ML and full-stack engineer';
  setTimeout(() => { if (!curCase) csBody.textContent = ''; }, 600);
  if (push) try { history.pushState(null, '', location.pathname + '#work'); } catch (e) {}
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
function route() { const m = location.hash.match(/^#\/work\/([a-z]+)/); if (m && SLUGS.includes(m[1])) openCase(m[1]); else closeCase(false); }
addEventListener('hashchange', route); route();
$('#cs-x').onclick = () => closeCase(true);
addEventListener('keydown', e => {
  if (!curCase) return;
  if (e.key === 'Escape') closeCase(true);
  if (e.key === 'Tab') { const f = $$('a[href],button,video[controls],[tabindex="0"]', cs).filter(x => x.offsetParent !== null); if (!f.length) return; const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
});

/* ---------- ask my work ---------- */
const IX = Ask.buildIndex(Ask.PASSAGES);
const form = $('#ask'), q = $('#q'), out = $('#answer'), live = $('#live');
const SUGGEST = ['Can he build RAG systems?', 'How does AgentGate stop prompt injection attacks?', 'Is he looking for an internship?', 'What recall did DocuMind reach?', 'Does he have machine learning experience?', 'Does he use AI to write code?'];
$('#chips').innerHTML = SUGGEST.map(s => `<button type="button" class="chip">${esc(s)}</button>`).join('');
$('#chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; q.value = b.textContent; ask(q.value); });
const PH = SUGGEST.concat(['What is his SGPA?', 'What is Lighter?']); let phI = 0;
if (!RM) setInterval(() => { if (document.activeElement !== q && !q.value) { phI = (phI + 1) % PH.length; q.placeholder = PH[phI]; } }, 2600);

function ask(text) {
  const r = Ask.answer(IX, text);
  wall.light(r.terms, r.refused ? [] : r.hits[0] && Ask.tokens(r.hits[0].p.text));
  if (r.refused) {
    out.innerHTML = `<div class="a-main a-refuse"><p class="a-q mono">${esc(text)}</p><p class="a-text">That's not in my notes, so I won't guess.</p>
    <p class="a-meta mono"><span>searched <b>${r.passages}</b> passages in <b>${r.ms.toFixed(1)} ms</b></span><span>question words covered: <b>${Math.round(r.coverage * 100)}%</b></span></p>
    <div class="chips" style="margin-top:16px">${SUGGEST.slice(0, 3).map(s => `<button type="button" class="chip">${esc(s)}</button>`).join('')}</div></div>`;
  } else {
    const max = r.hits[0].score;
    out.innerHTML = `<div class="a-main"><p class="a-q mono">${esc(text)}</p><p class="a-text">${Ask.highlight(r.sentences.join(' '), r.terms)}</p>
    <p class="a-meta mono"><span>retrieved in <b>${r.ms.toFixed(1)} ms</b></span><span><b>${r.passages}</b> passages searched</span><span><b>0</b> API calls</span><span>coverage <b>${Math.round(r.coverage * 100)}%</b></span></p></div>
    <div class="ev">${r.hits.map(h => `<a href="${h.p.link}"><span class="src">${esc(h.p.source)}<small>${esc(h.p.id)}</small></span><span><p>${Ask.highlight(h.p.text, r.terms)}</p><span class="bar"><i style="width:${Math.max(6, h.score / max * 100).toFixed(0)}%"></i></span></span><span class="sc">BM25 ${h.score.toFixed(2)}</span></a>`).join('')}</div>`;
  }
  out.hidden = false;
  out.querySelectorAll('.chip').forEach(b => b.onclick = () => { q.value = b.textContent; ask(q.value); });
}
form.addEventListener('submit', e => { e.preventDefault(); const t = q.value.trim(); if (t) ask(t); });
let tId = 0;
q.addEventListener('input', () => { clearTimeout(tId); tId = setTimeout(() => {
  const t = q.value.trim(); if (!t) { live.textContent = ''; wall.light([]); return; }
  const r = Ask.search(IX, t, 1); const n = wall.light(r.terms);
  live.innerHTML = n ? `lighting <b>${n}</b> matching words across my notes` : 'no matches yet';
}, 50); });
addEventListener('keydown', e => {
  if ((e.key === '/' || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) && document.activeElement !== q && !curCase && !/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); q.scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' }); }
});

/* ---------- the word wall: every word in my notes; matches light up as you type ---------- */
const wall = (() => {
  const cv = $('#wall'), ctx = cv.getContext('2d');
  const seen = new Set(), list = [];
  for (const p of Ask.PASSAGES) for (const w of (p.source + ' ' + p.text).split(/[\s-]+/)) {
    const clean = w.replace(/[^A-Za-z0-9@%.+#-]/g, '').replace(/^[.]+|[.]+$/g, ''); if (clean.length < 3) continue;
    const key = clean.toLowerCase(); if (seen.has(key)) continue; seen.add(key); list.push({ w: clean, st: Ask.stem(key), a: 0, t: 0, e: 0, et: 0 });
  }
  let W = 0, H = 0, dpr = 1, fs = 13, items = [], raf = 0, mx = -1e4, my = -1e4;
  function layout() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fs = W < 700 ? 11 : 13; ctx.font = `500 ${fs}px "JetBrains Mono", monospace`;
    items = []; let x = 12, y = 24, k = 0; const lh = fs + 11;
    while (y < H + lh) { const it = list[k % list.length]; const w = ctx.measureText(it.w).width;
      if (x + w > W - 8) { x = 12 - (Math.floor(y / lh) % 2) * 30; y += lh; continue; }
      items.push({ it, x, y, w }); x += w + 18; k++; }
    draw();
  }
  function draw() {
    ctx.clearRect(0, 0, W, H); let moving = false;
    const lit = [];
    for (const o of items) {
      const it = o.it; it.a += (it.t - it.a) * (RM ? 1 : .14); it.e += (it.et - it.e) * (RM ? 1 : .08); if (Math.abs(it.t - it.a) > .01 || Math.abs(it.et - it.e) > .01) moving = true;
      const d = Math.hypot(o.x + o.w / 2 - mx, o.y - my), near = Math.max(0, 1 - d / 180);
      if (it.a > .05 || it.e > .05) lit.push(o);
      ctx.fillStyle = `rgba(154,161,173,${(.13 + near * .4) * (1 - Math.min(1, it.a + it.e))})`; ctx.fillText(o.it.w, o.x, o.y);
    }
    // Darken behind the headline and the ask box so the text stays readable, then draw matches on top.
    const g = ctx.createRadialGradient(W * .3, H * .55, 0, W * .3, H * .55, Math.max(W, H) * .75);
    g.addColorStop(0, 'rgba(10,12,16,.94)'); g.addColorStop(.45, 'rgba(10,12,16,.72)'); g.addColorStop(1, 'rgba(10,12,16,.2)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const o of lit) {
      // Matched words get the highlighter: a yellow bar wipes in behind them, as in DocuMind.
      const a = o.it.a;
      if (a <= .05) { ctx.fillStyle = `rgba(255,90,31,${.85 * o.it.e})`; ctx.fillText(o.it.w, o.x, o.y); continue; }
      ctx.fillStyle = `rgba(255,225,77,${a})`; ctx.fillRect(o.x - 3, o.y - fs + 1, (o.w + 6) * Math.min(1, a * 1.15), fs + 6);
      ctx.fillStyle = `rgba(26,22,0,${a})`; ctx.fillText(o.it.w, o.x, o.y);
    }
    raf = moving ? requestAnimationFrame(draw) : 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(draw); }
  function light(terms, evidence) { const set = new Set(terms), ev = new Set(evidence || []); let n = 0; for (const it of list) { it.t = set.has(it.st) ? 1 : 0; it.et = ev.has(it.st) ? 1 : 0; if (it.t) n++; } kick(); return n; }
  // Re-layout whenever the hero changes size (window resize, or an answer making the hero taller).
  let lastW = 0, lastH = 0;
  new ResizeObserver(() => { if (cv.clientWidth === lastW && cv.clientHeight === lastH) return; lastW = cv.clientWidth; lastH = cv.clientHeight; clearTimeout(layout.t); layout.t = setTimeout(layout, 60); }).observe(cv);
  if (!RM && matchMedia('(pointer:fine)').matches) $('.hero').addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; kick(); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(layout);
  layout();
  return { light };
})();

/* ---------- eval runner ---------- */
$('#run').addEventListener('click', async () => {
  const btn = $('#run'), rows = $('#rows'); btn.disabled = true; btn.textContent = 'Running…'; rows.innerHTML = '';
  const res = Ask.runEval(IX);
  for (const r of res.rows) {
    const li = document.createElement('li');
    li.innerHTML = `<span class="ic ${r.pass ? 'p' : 'f'}" aria-label="${r.pass ? 'pass' : 'fail'}">${r.pass ? '✓' : '×'}</span><span class="rq">${esc(r.q)}<small>${r.refuse ? 'should refuse' : 'expects a known source'}</small></span><span class="g">${r.refuse ? (r.pass ? 'refused' : 'answered') : esc(r.got)} · ${r.ms.toFixed(1)} ms</span>`;
    rows.appendChild(li); if (!RM) await new Promise(f => setTimeout(f, 45));
  }
  $('#s1').textContent = Math.round(res.recall1 * 100) + '%'; $('#s3').textContent = Math.round(res.recall3 * 100) + '%';
  $('#sr').textContent = res.refusedOk + '/' + res.refuseN; $('#sm').textContent = res.ms.toFixed(1) + ' ms';
  btn.disabled = false; btn.textContent = 'Run it again';
});

/* ---------- small things ---------- */
const nav = $('#nav');
addEventListener('scroll', () => nav.classList.toggle('solid', scrollY > 40), { passive: true });
const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach(el => rio.observe(el));
$('#mail').addEventListener('click', async () => { const c = $('#copied'); try { await navigator.clipboard.writeText('upparikarthik505@gmail.com'); c.textContent = 'Copied to your clipboard.'; } catch (e) { const r = document.createRange(); r.selectNodeContents($('#mail')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); c.textContent = 'Selected. Press Ctrl+C or Cmd+C to copy.'; } });

/* The page meter: a nod to Lighter. It fills as you read, and at the end it asks the question. */
const meter = $('#meter'), mt = $('#mt');
function updMeter() {
  const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? Math.min(100, Math.round(scrollY / max * 100)) : 0;
  meter.style.setProperty('--p', p); meter.classList.toggle('on', scrollY > innerHeight * .6 && !curCase);
  const full = p >= 97; meter.classList.toggle('full', full); mt.textContent = full ? 'Limit reached. Hire me?' : 'Context used ' + p + '%';
}
addEventListener('scroll', updMeter, { passive: true }); updMeter();
})();
