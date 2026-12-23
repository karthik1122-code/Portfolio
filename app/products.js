// The products, in the order they appear. Every figure here comes from a test run or a README in that repo.
const gh = (r) => "https://github.com/karthik1122-code/" + r;
export const products = [
  { slug: "signoff", cut: [10.2, 15.95, 13.2], name: "Signoff", kind: "AI agent security", tone: "light", say: "It checks every tool call an AI agent makes before it runs. Of my 44 attacks, 37 were blocked and seven were held for a person.", live: "https://agentgate-lake.vercel.app", repo: gh("agentgate"), was: "AgentGate", stack: "Node.js and Postgres" },
  { slug: "kvstore", cut: [10.0, 17.9, 13.4], name: "kvstore", kind: "Database", tone: "light", say: "A database I wrote in C++ that you can kill halfway through a write. In 20 forced kills it has lost nothing it confirmed.", repo: gh("kvstore"), stack: "C++17, CMake and WebAssembly" },
  { slug: "tinygpt", cut: [1.2, 8.9, 4.3], name: "TinyGPT", kind: "Language model", tone: "sky", say: "A language model I trained from scratch. All 50,176 of its numbers load in your browser. It offers the next word and you pick.", live: "/labs/tinygpt/", repo: gh("tinygpt"), stack: "PyTorch and JavaScript" },
  { slug: "nanoscope", cut: [7.1, 15.9, 9.6], name: "nanoscope", kind: "AI research", tone: "light", say: "I trained a small GPT on children’s stories, then took it apart. Each switch inside it reacts to certain words.", live: "/nanoscope/", repo: gh("nanoscope"), stack: "PyTorch and NumPy" },
  { slug: "footnote", cut: [4.0, 11.9, 10.35], name: "Footnote", kind: "Search with sources", tone: "light", say: "It answers from the Express 5 docs and marks the sentence it used. If the docs don’t say, neither does it.", live: "https://documind-opal-alpha.vercel.app", repo: gh("documind"), was: "DocuMind", stack: "Node.js, with Postgres for accounts" },
  { slug: "comeback", cut: [13.7, 19.7, 16.9], name: "Comeback", kind: "Payments", tone: "light", say: "It works out why a payment failed and what’s safe to do about it. No money moves until a person says yes.", live: "https://recoverflow-ten.vercel.app/#demo", repo: gh("recoverflow"), was: "RecoverFlow", stack: "Node.js, Postgres and Razorpay test mode" },
  { slug: "evalkit", cut: [9.6, 16.0, 12.6], name: "evalkit", kind: "AI testing", tone: "light", say: "One AI beat another on 26 questions. Better, or just lucky? evalkit draws the test again 5,000 times to find out.", live: "/labs/evalkit/", repo: gh("evalkit"), stack: "Python and JavaScript" },
  { slug: "dogear", cut: [10.6, 15.2, 11.8], name: "Dogear", kind: "Notes and tasks", tone: "light", say: "Fold a line in your notes and it becomes a task, with the person and the date already on it.", live: "https://cognispace-sigma.vercel.app", repo: gh("cognispace"), was: "CogniSpace", stack: "React, Express, MongoDB and Gemini" },
];
export const old = { documind: "footnote", agentgate: "signoff", recoverflow: "comeback", cognispace: "dogear" };

export const pulls = [
  ["OpenTelemetry", "Tests for click commands when tracing is switched off", "https://github.com/open-telemetry/opentelemetry-python-contrib/pull/5519"],
  ["OpenTelemetry", "The same tests for async click", "https://github.com/open-telemetry/opentelemetry-python-contrib/pull/5524"],
  ["Kubeflow", "Unit tests for the Katib optimiser helpers", "https://github.com/kubeflow/sdk/pull/1116"],
];
export const road = [
  ["2024", "Airbac Labs", "Student intern", "Learned Python and machine learning by building prediction models on stock-market data."],
  ["2024", "Rubaroo", "STEM volunteer", "Ran sessions for more than 100 students."],
  ["2024", "T-Works", "Prototype developer", "Calibrated sensors and wired them to a model, for street lights that decide when to switch on."],
  ["2025", "NIAT, Hyderabad", "B.Tech, Computer Science (AI/ML)", "Studying until 2029. 9.52 SGPA in semester 3."],
  ["2026", "Eight products", "Built, tested and online", "You just used most of them."],
];
export const skills = [
  ["Systems", "C++, crash recovery, WebAssembly", "kvstore"],
  ["AI safety", "Policy checks, approvals, audit logs", "signoff"],
  ["Search", "Ranking, sources, refusals", "footnote"],
  ["Machine learning", "Python, PyTorch, training from scratch", "tinygpt"],
  ["Testing AI", "Test sets, error bars, regression checks", "evalkit"],
  ["Full stack", "React, Node.js, Express, MongoDB, Postgres", "dogear"],
];
