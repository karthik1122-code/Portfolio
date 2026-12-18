export const projects = [
  {
    name: "CogniSpace",
    sum: "A notes, docs and sprint workspace with a block editor and an AI Copilot that edits the page you are on.",
    bul: [
      "TipTap block editor with a \u201c/\u201d menu, toggles, to-dos and a selection toolbar. Copilot improves or summarizes selected text.",
      "Gemini responses stream to the page over SSE. You review before inserting, can stop mid-stream, and can undo an insert.",
      "Autosave only says \u201cSaved\u201d once the server confirms. Offline edits retry with backoff, and a version check offers \u201ckeep mine\u201d or \u201cload theirs\u201d on conflict.",
      "Version history with one-click restore, undo for deletes, a \u2318K command palette and a drag-and-drop sprint board.",
      "Express 5 and MongoDB Atlas, JWT in an httpOnly cookie, rate limits and sanitized AI output. No real-time multiplayer yet.",
    ],
    stack: "React 19, TipTap, Framer Motion, Express 5, MongoDB, Gemini, SSE",
    live: "https://cognispace-sigma.vercel.app",
    repo: "https://github.com/karthik1122-code/cognispace",
    walk: "cognispace",
    slug: "cognispace",
    result: "Versioned saves",
    finding:
      "A stale save triggers a version check. The writer chooses which copy to keep. Live collaborative editing is still out of scope.",
  },
  {
    name: "RecoverFlow",
    sum: "Policy-first revenue recovery for failed Razorpay payments, built to the Razorpay AI Buildathon brief (Track 03). I built it for practice and did not enter the buildathon.",
    bul: [
      "Deterministic pattern rules diagnose the failure from payment signals, a policy layer decides what is allowed, and a human approves one bounded action. No automatic charge, refund or retry.",
      "Policy codes: NO_CONSENT, HIGH_VALUE_REVIEW, EXCEPTION_QUEUE, LOW_CONFIDENCE, HUMAN_GATE.",
      "Verifies X-Razorpay-Signature HMACs, rejects forged webhooks and processes each event once.",
      "Hash-chained audit log that visibly breaks if history is edited, plus consent-safe English and Hinglish message drafts.",
      "Postgres store: the idempotency key, event and audit record commit in one transaction, tested with 200 simultaneous deliveries producing one record. 47-case hard evaluation set: 72.3% to 97.9% after fixing what it found, 0 unsafe actions (measured on the cases used to fix the rules, so a regression gate, not live accuracy). 49 tests and CI, plus accounts with viewer, approver and admin roles. Demo data is synthetic and Razorpay is Test Mode only.",
    ],
    stack: "Node 22, HMAC webhooks, Policy engine, Hash-chained audit log",
    live: "https://recoverflow-ten.vercel.app/#demo",
    repo: "https://github.com/karthik1122-code/recoverflow",
    walk: "recoverflow",
    slug: "recoverflow",
    result: "200 deliveries · 1 record",
    finding:
      "A single Postgres transaction deduplicated 200 simultaneous deliveries of the same event in a test. No live payments were involved.",
  },
  {
    name: "DocuMind",
    sum: "Question answering over the Express 5 docs, built evaluation-first: the 50-question test set and the metrics came before the pipeline, so each design choice is measured.",
    bul: [
      "Section-aware chunking, stemmed BM25, a local LSA index fused with RRF, and a reranker. At the same context size, heading-based chunks beat fixed windows (recall@1 65.7% vs 51.4%).",
      "Best local pipeline: recall@1 71.4%, recall@3 85.7%, recall@5 91.4% on 35 answerable questions I wrote myself. Differences of one or two questions are noise.",
      "Extractive mode refused all 15 unanswerable questions (0 false answers) but answered only 29% of all 50 test questions correctly (24% on the held-out half). Safe and conservative, not smart, and the README says so.",
      "Two paraphrase questions are missed by every local method. Gemini embeddings and LLM answers are written and tested against mocks, with their numbers marked pending until run with a key.",
      "Streaming chat UI over SSE, request limits and CSP. You can also index your own documents in memory and ask them the same way. 25 tests, including gates that fail if an unanswerable question is ever answered.",
    ],
    stack: "Node 22, BM25, LSA, RRF, SSE, Evaluation harness",
    live: "https://documind-opal-alpha.vercel.app",
    repo: "https://github.com/karthik1122-code/documind",
    walk: "documind",
    slug: "documind",
    result: "85.7% recall@3",
    finding:
      "On 35 answerable questions I wrote, BM25 and LSA put the right passage in the top three 30 times. Two paraphrases defeated every local method.",
  },
  {
    name: "AgentGate",
    sum: "A policy gate and approval runtime for AI agent tool calls. The agents are scripted and the world is simulated; the gate is the product.",
    bul: [
      "Canonicalizes each call before judging it (decodes paths, folds case), so the policy judges exactly what runs. Default deny.",
      "Approval is bound to the hash of one exact call, needs a different person than the actor, expires, and is re-checked against policy at execution.",
      "Event-sourced runs in a hash-chained log with optimistic concurrency, so a run can resume after a restart and executes effectively once.",
      "Adversarial suite of 56 cases: 44 attacks (37 denied, 7 held for a human, 0 executed) and 12 legitimate calls (0 wrongly denied). I wrote both the policy and the attacks.",
      "Per-user accounts with viewer, approver and admin roles: the approver in the log is the signed-in user, not a name the browser sends. 83 passing tests, and 15 hand-applied bugs were each caught by at least one test. No LLM planner yet, so nothing here measures a real model\u2019s injection resistance.",
    ],
    stack: "Node 22, Policy engine, Event sourcing, Postgres, Hash chain",
    live: "https://agentgate-lake.vercel.app",
    repo: "https://github.com/karthik1122-code/agentgate",
    walk: "agentgate",
    slug: "agentgate",
    result: "0 of 44 attacks ran",
    finding:
      "The policy denied 37 scripted attacks and held seven for approval. I wrote the attacks and the rules. This measures the gate in simulation.",
  },
  {
    name: "SpendLog",
    sum: "A small expense tracker with accounts, monthly budgets and a six-month chart, built to be explained end to end: every route, query and test is something I can walk through.",
    bul: [
      "React dashboard with a monthly total, change versus last month, budget bar, six-month chart and category breakdown, plus a landing page.",
      "Search runs on the server across all months with a debounced input, and results are paged (page and limit, capped at 50).",
      "Sign-up and login with bcrypt-hashed passwords and a JWT in an httpOnly cookie. Failed logins are rate limited (5 per 15 minutes per IP and email) and responses carry security headers.",
      "Every query is scoped to the logged-in user. Undo restores a deleted expense with its original date, and CSV export neutralizes spreadsheet formulas.",
      "23 automated tests run against an app factory that takes injected models, so the API is tested without a database.",
    ],
    stack: "React 19, Vite, Express 5, Mongoose, MongoDB Atlas, JWT, Render",
    live: "https://karthikuppari.vercel.app/demos/spendlog/",
    repo: "https://github.com/karthik1122-code/spendlog",
    walk: null,
    slug: "spendlog",
    result: "23 API tests",
    finding:
      "Injecting models lets 23 tests exercise the API without a database. These tests leave database integration unmeasured.",
  },
];
export const details = {
  0: {
    img: "p0",
    loop: "cognispace",
    kind: "AI workspace",
    d: "Notes, docs and a sprint board in one workspace. The AI Copilot edits the page you're on, and you review every change before it lands.",
    stats: [
      {
        v: "45",
        l: "server tests covering the API, the AI routes and the workspace",
      },
    ],
    facts: [
      'Autosave only says "Saved" once the server confirms it',
      'Edit conflicts offer "keep mine" or "load theirs" instead of losing work',
      "AI edits stream in, and you can stop or undo them",
    ],
    dec: [
      [
        "Autosave waits for the server",
        'The page only says "Saved" once the server confirms, and offline edits retry with backoff.',
      ],
      [
        "You approve AI edits",
        "Copilot output streams in for review before it is inserted, and an insert can be stopped or undone.",
      ],
      [
        "Only call the model when it can help",
        '"Ask your workspace" runs BM25 over your pages and only calls Gemini when the best passage covers at least half the question\'s words.',
      ],
    ],
    limit: "No real-time multiplayer yet.",
  },
  2: {
    img: "p2",
    loop: "documind",
    kind: "Retrieval and evaluation",
    d: 'Ask the Express 5 docs a question and get an answer marked at the exact source sentence, or a clear "not in the docs".',
    stats: [
      {
        v: "91.4%",
        l: "recall@5 on 35 answerable questions with the best local pipeline",
      },
      {
        v: "15 of 15",
        l: "unanswerable questions refused, with 0 false answers",
      },
    ],
    facts: [
      "Heading-based chunks beat fixed windows at the same context size: recall@1 65.7% vs 51.4%",
    ],
    dec: [
      [
        "Test set before pipeline",
        "The 50-question test set and its metrics came first. Retrieval settings are standard defaults chosen before looking at results.",
      ],
      [
        "Heading-based chunks over fixed windows",
        "At the same context size, recall@1 went from 51.4% to 65.7%.",
      ],
      [
        "Refuse rather than guess",
        "The refusal threshold was picked on the first 25 questions and reported on the other 25. The test suite fails if an unanswerable question is ever answered.",
      ],
    ],
    limit:
      "Extractive mode answers only 29% of all 50 questions correctly (24% on the held-out half): sentence matching cannot bridge paraphrases. Two paraphrase questions are missed by every local method, and the Gemini numbers stay marked pending until they are run with a key.",
  },
  1: {
    img: "p1",
    loop: "recoverflow",
    kind: "Payments and policy",
    d: "Recovers failed Razorpay payments. Rules diagnose the failure from payment signals, a policy layer decides what's allowed, and a person approves the one action taken.",
    stats: [
      {
        v: "46 of 47",
        l: "hard cases diagnosed correctly after fixing the rules, up from 34 of 47",
      },
      { v: "0", l: "unsafe actions: no automatic charge, refund or retry" },
    ],
    facts: ["200 simultaneous webhook deliveries produce exactly one record"],
    dec: [
      [
        "Rules diagnose, policy decides",
        "Deterministic pattern rules read the payment signals and propose a diagnosis, a separate policy layer decides what is allowed, and a person approves one bounded action.",
      ],
      [
        "A regression gate in CI",
        'The first evaluation run caught a real bug: "fund" matched "Refund processed". CI now fails on any unsafe action or if accuracy drops under 95%.',
      ],
      [
        "One transaction per event",
        "The idempotency key, event and audit record commit together in Postgres, so 200 simultaneous deliveries produce one record.",
      ],
    ],
    limit:
      "The 47 cases were also used to fix the rules, so this is a regression gate, not live accuracy. Demo data is synthetic and Razorpay runs in Test Mode.",
  },
  4: {
    img: "p4",
    kind: "Full-stack",
    d: "An expense tracker small enough to explain end to end: budgets, a six-month chart, search and CSV export.",
    stats: [
      { v: "23", l: "automated tests passing" },
      { v: "5", l: "failed logins allowed per 15 minutes, per IP and email" },
    ],
    dec: [
      [
        "Built to be explained",
        "Every route, query and test is something I can explain end to end.",
      ],
      [
        "Tests without a database",
        "The API is built by an app factory that takes injected models, so unit tests run against fakes, and CI also runs a Playwright journey against a real MongoDB.",
      ],
      [
        "Search on the server",
        "Search runs across all months with a debounced input, and results are paged with a cap of 50.",
      ],
    ],
    render: true,
    limit: "",
  },
  3: {
    img: "p3",
    kind: "Agent security",
    d: "A gate for AI agent tool calls: default deny, approval by a second person, tamper-evident log.",
    stats: [
      { v: "0 of 44", l: "attacks executed: 37 denied, 7 held for a human" },
      { v: "0 of 12", l: "legitimate calls wrongly denied" },
    ],
    dec: [
      [
        "Judge exactly what runs",
        "Each call is canonicalized first (paths decoded, case folded), then checked against a default-deny policy.",
      ],
      [
        "Approval bound to one call",
        "Approval is tied to the hash of one exact call, needs a different person than the actor, expires, and is re-checked at execution.",
      ],
      [
        "Report false blocks too",
        "It shows the false-block rate next to the block rate, since a gate that blocks everything scores perfectly on attacks.",
      ],
    ],
    limit:
      "The agents are scripted and there is no LLM planner yet, so nothing here measures a real model's injection resistance.",
  },
};

/**
 * Engineering repositories with no deployed surface: a C++ library and a
 * research project. They are not in `projects` because every entry there has
 * a live demo, a product screenshot and a system flow, and these have none —
 * kvstore has no interface at all. They are not labs either, since a lab is
 * an interactive page under /labs/. Every figure below was reproduced from
 * the command named beside it, not copied from a README.
 */
export const systems = [
  {
    id: "kvstore",
    name: "kvstore",
    kind: "Storage engine",
    lede: "A crash-safe, log-structured key-value store in C++17. A put is one sequential append, a get is one disk read, and the log is the only source of truth: the in-memory index is rebuilt from it every time the store opens.",
    stack: ["C++17", "CMake", "Group commit", "pthread rwlock"],
    result:
      "395 acknowledged writes verified after SIGKILL, 0 torn records at the tail",
    proof: "./build/crash_test, 13 unit tests, ASan, TSan and UBSan in CI",
    repo: "https://github.com/karthik1122-code/kvstore",
  },
  {
    id: "nanoscope",
    live: "/nanoscope/",
    name: "nanoscope",
    kind: "Interpretability",
    lede: "A small GPT written out rather than imported — rotary embeddings, grouped-query attention, RMSNorm, SwiGLU — then pulled apart with a sparse autoencoder to read which directions its residual stream actually uses.",
    stack: ["PyTorch", "NumPy", "Byte-level BPE", "Sparse autoencoder"],
    result:
      "3,072 features, 0 dead, 76.8% of residual variance explained at 21.1 active per token",
    proof: "scripts/sae.py, 16 tests, trained on two CPU cores",
    repo: "https://github.com/karthik1122-code/nanoscope",
  },
];
