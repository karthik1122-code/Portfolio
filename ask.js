/* Ask my work: retrieval over my own notes, in the browser.
   No language model and no API call. A question is tokenised, expanded with a small synonym table,
   scored against every passage with BM25, and answered with the best sentences of the top passage.
   If too little of the question is covered, it says so instead of guessing.
   Works in the browser (window.Ask) and in Node (module.exports) so the same code is tested. */
(function (root) {
  'use strict';

  // Each passage: id, source (what the visitor sees), link (where it lives on the page), text.
  const PASSAGES = [
    { id: 'about', source: 'About', link: '#top', text: 'I am Karthik Uppari, a second-year B.Tech Computer Science (AI/ML) student at NIAT in Hyderabad, India. I build full-stack products with AI inside, deploy them, and measure them. I am open to AI/ML, generative AI and software engineering internships.' },
    { id: 'looking', source: 'About', link: '#contact', text: 'I am looking for an internship in AI/ML, generative AI, LLM applications or full-stack software engineering, at a product company or an AI startup. I can work remote or on-site in Hyderabad around my college timetable. The fastest way to reach me is email: upparikarthik505@gmail.com.' },
    { id: 'contact', source: 'Contact', link: '#contact', text: 'Email upparikarthik505@gmail.com. GitHub github.com/karthik1122-code. LinkedIn linkedin.com/in/karthik-uppari-4005a7373. My resume is a one-page PDF you can download from this site. I am based in Hyderabad, India, on IST.' },
    { id: 'projects', source: 'Work', link: '#work', text: 'My projects: Lighter, a Chrome extension for AI chat power users; DocuMind, evaluation-first RAG over documentation; AgentGate, a policy gate for AI agent tool calls; CogniSpace, an AI workspace that turns notes into tasks; RecoverFlow, policy-first recovery for failed payments; and SpendLog, a full-stack expense tracker. All of these projects are deployed and you can try them live.' },
    { id: 'how-ai', source: 'How I build', link: '#build', text: 'I build with AI coding tools like a fast junior engineer: I write the spec, review every change and own the decisions. Then I read the code, run the tests and trace the key flows until I can explain how each part works. I do not ship a number I cannot reproduce.' },
    { id: 'principles', source: 'How I build', link: '#build', text: 'Measure before polishing: write the test set and the metric first, then build. Let the AI propose and let deterministic code decide anything risky. Saved means saved: only say Saved after the server confirms. Put the catch next to every number.' },

    { id: 'documind', overview: true, source: 'DocuMind', link: '#/work/documind', text: 'DocuMind is question answering over the Express 5 documentation, built evaluation-first with retrieval-augmented generation (RAG). The 50-question test set and the metrics came before the pipeline, so every design choice is measured. It cites the exact source sentence and refuses when the docs do not cover the question.' },
    { id: 'documind-pipeline', source: 'DocuMind', link: '#/work/documind', text: 'The DocuMind retrieval pipeline chunks the docs by heading, ranks passages with stemmed BM25 and a local LSA semantic index, fuses the two rankings with reciprocal rank fusion (RRF), and reranks the top passages. At the same context size, heading chunks beat fixed windows: recall@1 65.7% against 51.4%.' },
    { id: 'documind-results', source: 'DocuMind', link: '#/work/documind', text: 'The best DocuMind pipeline reached recall@1 71.4%, recall@3 85.7% and recall@5 91.4% on 35 answerable questions. It refused all 15 unanswerable questions with zero false answers, but its extractive mode answered only 29% of the answerable questions correctly. I wrote the questions myself, so these numbers will not transfer unchanged to other docs. Gemini embeddings and LLM answers are written and tested against mocks, with their numbers pending.' },

    { id: 'agentgate', overview: true, source: 'AgentGate', link: '#/work/agentgate', text: 'AgentGate is a policy gate and approval runtime for AI agent tool calls. Agents that call tools can be talked into harmful actions by text they read, so the safety check cannot live in the prompt. Every call is checked by a default-deny policy engine before it runs.' },
    { id: 'agentgate-design', source: 'AgentGate', link: '#/work/agentgate', text: 'AgentGate canonicalises each tool call before judging it, so spelling tricks do not get through. A human approval is bound to the hash of one exact call, needs a different person than the actor, expires, and is re-checked at execution. Every step goes into an event-sourced, hash-chained log in Postgres. It is built with Node 22, Postgres and plain JavaScript on the front end.' },
    { id: 'agentgate-results', source: 'AgentGate', link: '#/work/agentgate', text: 'The AgentGate adversarial security suite has 44 prompt injection and tool attacks: 37 denied, 7 held for a human, 0 executed. Of 12 legitimate calls, 0 were wrongly denied. It has 70 tests, and 15 bugs I planted by hand were each caught by at least one test. The agents are scripted, so this does not measure how a real model resists injection.' },

    { id: 'recoverflow', overview: true, source: 'RecoverFlow', link: '#/work/recoverflow', text: 'RecoverFlow is policy-first AI revenue recovery for failed Razorpay payments. The AI only proposes a diagnosis, a deterministic policy layer decides what is allowed, and a human approves one bounded action. There is no automatic charge, refund or retry. It runs on Razorpay Test Mode only.' },
    { id: 'recoverflow-eng', source: 'RecoverFlow', link: '#/work/recoverflow', text: 'RecoverFlow verifies Razorpay webhook HMAC signatures and processes each webhook once: the idempotency key, the event and the audit record commit in one Postgres transaction. 200 simultaneous deliveries produced exactly one record. It keeps a hash-chained audit log, has 49 tests and runs in CI.' },
    { id: 'recoverflow-results', source: 'RecoverFlow', link: '#/work/recoverflow', text: 'On 47 hard payment-failure messages, RecoverFlow diagnosis accuracy went from 72.3% to 97.9% after fixing what the first run exposed, with 0 unsafe actions. I tuned the rules on those same cases, so 97.9% is a regression gate, not live accuracy.' },

    { id: 'cognispace', overview: true, source: 'CogniSpace', link: '#/work/cognispace', text: 'CogniSpace is an AI workspace for notes, docs and a sprint board. It turns meeting notes into tracked tasks with owners and due dates, and answers questions across all your pages with citations back to the source. The Copilot streams Gemini responses over server-sent events into a review panel you can stop, then insert with undo.' },
    { id: 'cognispace-eng', source: 'CogniSpace', link: '#/work/cognispace', text: 'CogniSpace autosave only says Saved after the server confirms. A version check turns a conflict into a choice, keep mine or load theirs, instead of a silent overwrite. It uses React, a TipTap block editor, Express 5, MongoDB Atlas, JWT in an httpOnly cookie, and rate limits on AI calls. 45 server tests and 9 browser tests run in CI.' },
    { id: 'cognispace-ai', source: 'CogniSpace', link: '#/work/cognispace', text: 'For AI in CogniSpace, Gemini returns schema-checked JSON so notes become tasks reliably, and BM25 search ranks passages before any model is called. If a model times out or hits a quota, it falls back to a second model, and if nothing relevant is found it makes no AI call at all.' },

    { id: 'lighter', overview: true, source: 'Lighter', link: '#work', text: 'Lighter is my Chrome extension for people who use AI chat every day. It adds folders, a prompt library, one-click export and a usage-limit meter to ChatGPT, Claude, Gemini, DeepSeek, Perplexity, Grok and Copilot. I built and launched it on the Chrome Web Store, with its own website at uselighter.app, and I run it end to end.' },

    { id: 'spendlog', overview: true, source: 'SpendLog', link: '#/work/spendlog', text: 'SpendLog is a full-stack expense tracker built as a pocket ledger: monthly budgets, a six-month chart, server-side search across every month, paging and CSV export. Login uses bcrypt and a JWT in an httpOnly cookie, failed logins are rate limited, and every query is scoped to the signed-in user. It runs on Render with MongoDB Atlas.' },

    { id: 'skills', source: 'Skills', link: '#path', text: 'Languages: Python, JavaScript and C++. AI: retrieval-augmented generation (RAG), BM25 and semantic search, evaluation harnesses, prompt engineering, LLM APIs (Gemini), structured JSON output and streaming with server-sent events. Machine learning fundamentals and data structures and algorithms (DSA), which I practise on LeetCode. Web: React, Node.js, Express, REST APIs, MongoDB, Postgres, JWT auth, rate limiting and automated testing. Tools: Git, GitHub Actions, Vercel and Render.' },
    { id: 'ml', source: 'Skills', link: '#path', text: 'My machine learning work so far: building stock-market prediction models in Python at Airbac Labs, and information retrieval and ranking work in DocuMind, where I compare chunking and ranking strategies on a labelled test set. My AI/ML degree covers machine learning, neural networks and NLP.' },

    { id: 'education', source: 'Path', link: '#path', text: 'Education: B.Tech in Computer Science (AI/ML) at NxtWave Institute of Advanced Technologies (NIAT), 2025 to 2029, with an SGPA of 9.52. Before that, Class XII at Texas International with 90.5%.' },
    { id: 'tworks', source: 'Path', link: '#path', text: 'Experience: IoT and Robotics Prototype Developer at T-Works, Hyderabad, August to September 2024. I built a prototype of AI-powered smart street lights: hardware integration, sensor calibration, IoT connectivity, and the link between the AI model and the physical system.' },
    { id: 'airbac', source: 'Path', link: '#path', text: 'Experience: Student Intern at Airbac Labs, Hyderabad, April to July 2024, an 8-week machine learning internship. I learned Python and machine learning and built stock-market prediction models.' },
    { id: 'rubaroo', source: 'Path', link: '#path', text: 'Volunteering: Community Volunteer at Rubaroo in August 2024. I created and led a STEM-career awareness project that reached more than 100 students through discussion, storytelling and interactive sessions.' },
    { id: 'this-site', source: 'This site', link: '#evals', text: 'This site answers questions with BM25 retrieval over my own notes, running in your browser. There is no language model and no API call, so it answers in a few milliseconds, costs nothing, and can only quote what I wrote. It ships with its own evaluation: recruiter-style questions with known answers, plus questions it must refuse.' }
  ];

  const NAMES = new Set(['documind', 'agentgate', 'recoverflow', 'cognispace', 'lighter', 'spendlog', 'tworks', 'airbac', 'rubaroo', 'niat']);
  const STOP = new Set('a an the and or but if of to in on at by for with from as is are was were be been being do does did has have had i me my mine you your he him his she her it its we our they them their this that these those what which whom whose when where why how can could would should will shall may might must about into over than then there here so not no yes any all some each very just also tell show give please karthik uppari karthiks does did done know knows say said build system systems get got make made use used built good great strong skilled'.split(' '));

  // Light synonym table: question words a visitor uses -> words in my notes.
  const SYN = {
    rag: ['retrieval', 'augmented'], llm: ['gemini', 'model', 'language'], llms: ['gemini', 'model', 'language'], gpt: ['gemini', 'model'],
    hire: ['internship', 'looking'], hiring: ['internship', 'looking'], available: ['internship', 'looking', 'remote'], availability: ['internship', 'looking', 'remote'], job: ['internship', 'looking'], role: ['internship', 'looking'], intern: ['internship'],
    reach: ['email', 'contact'], contact: ['email'], mail: ['email'], phone: ['email'], cv: ['resume'],
    study: ['education', 'degree', 'niat'], studying: ['education', 'degree'], college: ['education', 'niat', 'degree'], university: ['education', 'niat'], degree: ['education'], gpa: ['sgpa'], cgpa: ['sgpa'], grades: ['sgpa'], marks: ['sgpa'],
    security: ['attack', 'policy', 'gate'], secure: ['attack', 'policy'], safe: ['policy', 'unsafe', 'deny'], safety: ['policy', 'unsafe', 'deny'], injection: ['attack', 'prompt'], agent: ['agentgate', 'agents', 'tool'], agents: ['agentgate', 'tool'], agentic: ['agentgate', 'agent', 'tool'],
    payment: ['razorpay', 'recoverflow'], payments: ['razorpay', 'recoverflow'], fintech: ['razorpay', 'recoverflow', 'payment'],
    search: ['retrieval', 'bm25'], embeddings: ['semantic', 'lsa'], vector: ['semantic', 'lsa'], accuracy: ['recall', 'accuracy'], metric: ['recall', 'measure'], metrics: ['recall', 'measure'], evaluate: ['evaluation', 'measure'], evals: ['evaluation', 'test'], eval: ['evaluation', 'test'], benchmark: ['evaluation', 'test'],
    tests: ['test'], testing: ['test'], tested: ['test'], ci: ['test'],
    stack: ['react', 'node', 'express', 'mongodb'], frontend: ['react'], backend: ['express', 'node', 'postgres'], database: ['mongodb', 'postgres'], sql: ['postgres'],
    experience: ['experience', 'internship'], worked: ['experience'], work: ['experience'], internships: ['experience', 'internship'],
    volunteer: ['volunteering'], volunteering: ['volunteering', 'rubaroo'], leadership: ['led', 'rubaroo'], teaching: ['students', 'rubaroo'],
    extension: ['chrome', 'lighter'], chrome: ['lighter'], product: ['launched', 'built'], startup: ['launched', 'run'], founder: ['run', 'launched', 'lighter'],
    notes: ['notes', 'tasks'], task: ['tasks'], workspace: ['cognispace'], notion: ['cognispace', 'notes', 'docs'],
    expense: ['spendlog', 'expense'], budget: ['spendlog', 'budgets'], money: ['expense', 'budgets'],
    iot: ['iot', 'robotics', 'tworks'], robotics: ['robotics', 'tworks'], hardware: ['hardware', 'sensor'],
    programming: ['python', 'javascript', 'c++'], languages: ['python', 'javascript', 'c++'], language: ['python', 'javascript'], code: ['python', 'javascript'], coding: ['python', 'javascript', 'tools'],
    lose: ['overwrite', 'conflict', 'saved', 'autosave'], losing: ['overwrite', 'conflict', 'saved', 'autosave'], lost: ['overwrite', 'conflict', 'saved'], edits: ['autosave', 'saved', 'conflict'], edit: ['autosave', 'saved'],
    duplicate: ['once', 'idempotency'], duplicates: ['once', 'idempotency'], twice: ['once', 'idempotency'],
    dsa: ['dsa', 'algorithms', 'structures'], leetcode: ['dsa', 'leetcode'], algorithms: ['dsa', 'algorithms'], competitive: ['dsa', 'algorithms'],
    project: ['projects', 'deployed'], projects: ['projects', 'deployed'], portfolio: ['projects'], fast: ['milliseconds', 'instant'], speed: ['milliseconds'], quick: ['milliseconds'],
    who: ['student', 'computer', 'science'], yourself: ['student', 'computer', 'science'], introduce: ['student', 'computer', 'science'],
    python: ['python'], ml: ['machine', 'learning'], ai: ['ai'], machine: ['machine'], ai_tools: ['tools'], vibe: ['ai', 'tools', 'review'], claude: ['ai', 'tools', 'claude'], copilot: ['copilot', 'ai'],
    where: ['hyderabad'], location: ['hyderabad'], based: ['hyderabad'], live: ['hyderabad'], remote: ['remote']
  };

  // Very light stemming: enough to fold plurals and common endings.
  function stem(w) {
    if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3);
    if (w.length > 4 && w.endsWith('ies')) return w.slice(0, -3) + 'y';
    if (w.length > 4 && w.endsWith('ed') && !w.endsWith('eed')) return w.slice(0, -2);
    if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us')) return w.slice(0, -1);
    return w;
  }
  function words(text) {
    return (String(text).toLowerCase().replace(/[’']/g, '').replace(/(\w)-(\w)/g, '$1 $2').match(/[a-z0-9@.]+(?:[-+#][a-z0-9]+)*/g) || [])
      .map(w => w.replace(/^[.]+|[.]+$/g, '')).filter(Boolean);
  }
  function tokens(text) { return words(text).filter(w => !STOP.has(w)).map(stem); }

  function buildIndex(passages) {
    const docs = passages.map(p => {
      const toks = tokens(p.source + ' ' + p.text);
      const tf = new Map(); for (const t of toks) tf.set(t, (tf.get(t) || 0) + 1);
      return { p, tf, len: toks.length };
    });
    const df = new Map();
    for (const d of docs) for (const t of d.tf.keys()) df.set(t, (df.get(t) || 0) + 1);
    const avg = docs.reduce((a, d) => a + d.len, 0) / docs.length;
    return { docs, df, avg, N: docs.length };
  }

  function synFor(w) { return SYN[w] || SYN[stem(w)] || []; }
  function contentWords(text) { return [...new Set(words(text).filter(w => !STOP.has(w)))]; }
  function expand(qWords) {
    const out = new Map();
    for (const w of qWords) {
      const t = stem(w);
      out.set(t, Math.max(out.get(t) || 0, NAMES.has(t) ? 2 : 1));
      const raw = synFor(w);
      for (const s of raw) for (const st of tokens(s)) if (!out.has(st)) out.set(st, 0.6);
    }
    return out;
  }

  function search(index, question, k = 3) {
    const t0 = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    const qWords = contentWords(question);
    const qToks = [...new Set(qWords.map(stem))];
    const terms = expand(qWords);
    const K1 = 1.3, B = 0.72;
    const scored = index.docs.map(d => {
      let s = 0;
      for (const [t, w] of terms) {
        const f = d.tf.get(t); if (!f) continue;
        const n = index.df.get(t);
        const idf = Math.log(1 + (index.N - n + 0.5) / (n + 0.5));
        s += w * idf * (f * (K1 + 1)) / (f + K1 * (1 - B + B * d.len / index.avg));
      }
      if (s > 0 && d.p.overview) s *= 1.08;
      return { p: d.p, score: s, tf: d.tf };
    }).filter(x => x.score > 0).sort((a, b) => b.score - a.score);
    const top = scored.slice(0, k);
    // Coverage: share of the question's own words (or one of their synonyms) found in the top passage.
    let covered = 0;
    if (top[0]) for (const w of qWords) {
      const alts = [stem(w), ...synFor(w).flatMap(tokens)];
      if (alts.some(a => top[0].tf.has(a))) covered++;
    }
    const coverage = qWords.length ? covered / qWords.length : 0;
    const ms = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
    return { question, qToks, terms: [...terms.keys()], hits: top, coverage, ms, passages: index.N };
  }

  // Pick the one or two sentences of the top passage that share the most terms with the question.
  function answer(index, question) {
    const r = search(index, question, 3);
    const top = r.hits[0];
    const refuse = !top || r.coverage < 0.6 || top.score < 1.2 || r.qToks.length === 0;
    if (refuse) return { ...r, refused: true, sentences: [] };
    const sents = top.p.text.split(/(?<=[.!?])\s+(?=[A-Z0-9])/);
    const tset = new Set(r.terms);
    const ranked = sents.map((s, i) => ({ s: s.trim(), i, n: tokens(s).filter(t => tset.has(t)).length }))
      .sort((a, b) => b.n - a.n || a.i - b.i);
    const pick = ranked.filter(x => x.n > 0).slice(0, 2).sort((a, b) => a.i - b.i).map(x => x.s);
    return { ...r, refused: false, sentences: pick.length ? pick : [sents[0].trim()] };
  }

  // Wrap words of `text` whose stem is in `terms` with a marker, for highlighting. Returns HTML-safe string.
  function highlight(text, terms) {
    const set = new Set(terms);
    const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    // Mark whole words (and each part of a hyphenated word) whose stem matched; punctuation stays outside the mark.
    return String(text).split(/([A-Za-z0-9@+#’']+)/).map((part, i) => {
      if (i % 2 === 0) return esc(part);
      const w = part.toLowerCase().replace(/[’']/g, '');
      return (!STOP.has(w) && set.has(stem(w))) ? '<mark>' + esc(part) + '</mark>' : esc(part);
    }).join('');
  }

  // The site's own test set. Each answerable question names the passages that count as correct.
  const EVAL = [
    { q: 'Is Karthik looking for an internship?', ok: ['looking', 'about'] },
    { q: 'How do I contact him?', ok: ['contact', 'looking'] },
    { q: 'Can he build RAG systems?', ok: ['documind', 'documind-pipeline', 'skills'] },
    { q: 'What recall did DocuMind reach?', ok: ['documind-results', 'documind-pipeline'] },
    { q: 'Does DocuMind refuse questions it cannot answer?', ok: ['documind-results', 'documind'] },
    { q: 'How does AgentGate stop prompt injection attacks?', ok: ['agentgate-results', 'agentgate', 'agentgate-design'] },
    { q: 'How many attacks were executed in AgentGate?', ok: ['agentgate-results'] },
    { q: 'What is RecoverFlow?', ok: ['recoverflow'] },
    { q: 'How does RecoverFlow handle duplicate webhooks?', ok: ['recoverflow-eng'] },
    { q: 'What accuracy did RecoverFlow get?', ok: ['recoverflow-results'] },
    { q: 'What does CogniSpace do?', ok: ['cognispace'] },
    { q: 'How does CogniSpace avoid losing edits?', ok: ['cognispace-eng'] },
    { q: 'What happens when the Gemini model times out?', ok: ['cognispace-ai'] },
    { q: 'What is Lighter?', ok: ['lighter'] },
    { q: 'Which AI sites does the Chrome extension support?', ok: ['lighter'] },
    { q: 'What is SpendLog?', ok: ['spendlog'] },
    { q: 'What programming languages does he know?', ok: ['skills'] },
    { q: 'Does he have machine learning experience?', ok: ['ml', 'airbac'] },
    { q: 'Where does he study?', ok: ['education'] },
    { q: 'What is his SGPA?', ok: ['education'] },
    { q: 'What did he do at T-Works?', ok: ['tworks'] },
    { q: 'Has he done any volunteering?', ok: ['rubaroo'] },
    { q: 'Does he use AI to write code?', ok: ['how-ai'] },
    { q: 'How does this site answer questions?', ok: ['this-site'] },
    // Out of scope: the right behaviour is to refuse.
    { q: 'Does he know Kubernetes?', refuse: true },
    { q: 'What is his favourite movie?', refuse: true },
    { q: 'Has he published a research paper?', refuse: true },
    { q: 'What salary does he expect?', refuse: true },
    { q: 'Has he worked at Google?', refuse: true },
    { q: 'Can he write Rust?', refuse: true }
  ];

  function runEval(index, onRow) {
    let at1 = 0, at3 = 0, ans = 0, refusedOk = 0, refuseN = 0, falseAnswers = 0, ms = 0;
    const rows = EVAL.map(c => {
      const r = answer(index, c.q); ms += r.ms;
      let pass;
      if (c.refuse) { refuseN++; pass = r.refused; if (pass) refusedOk++; else falseAnswers++; }
      else {
        ans++;
        const ids = r.hits.map(h => h.p.id);
        const hit1 = !r.refused && c.ok.includes(ids[0]);
        const hit3 = !r.refused && ids.slice(0, 3).some(id => c.ok.includes(id));
        if (hit1) at1++; if (hit3) at3++;
        pass = hit1;
      }
      const row = { q: c.q, refuse: !!c.refuse, pass, got: r.refused ? 'refused' : (r.hits[0] && r.hits[0].p.source), ms: r.ms };
      if (onRow) onRow(row);
      return row;
    });
    return { rows, recall1: at1 / ans, recall3: at3 / ans, answerable: ans, refusedOk, refuseN, falseAnswers, ms };
  }

  const api = { PASSAGES, EVAL, tokens, stem, buildIndex, search, answer, highlight, runEval };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Ask = api;
})(typeof window !== 'undefined' ? window : globalThis);
