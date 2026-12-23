// The products, in the order they appear. Every figure here comes from a test run or a README in that repo.
const gh = (r) => "https://github.com/karthik1122-code/" + r;
export const products = [
  { slug: "kvstore", name: "kvstore", kind: "Database", scene: "above", win: "r", say: "A database I wrote in C++. Kill it halfway through a write and see what it loses. In 20 forced kills it has lost nothing it confirmed.", repo: gh("kvstore"), stack: "C++17, CMake and WebAssembly" },
  { slug: "signoff", name: "Signoff", kind: "AI agent security", scene: "towers", win: "l", say: "It checks every tool call an AI agent makes. Of my 44 attacks, 37 were blocked and seven were held for a person. Try your own.", live: "https://agentgate-lake.vercel.app", repo: gh("agentgate"), was: "AgentGate", stack: "Node.js and Postgres" },
  { slug: "footnote", name: "Footnote", kind: "Search with sources", scene: "whole", win: "open", say: "It answers from the Express 5 docs and marks the sentence it used. If the docs don’t say, neither does it.", live: "https://documind-opal-alpha.vercel.app", repo: gh("documind"), was: "DocuMind", stack: "Node.js, with no dependencies" },
  { slug: "tinygpt", name: "TinyGPT", kind: "Language model", scene: "inside", win: "open dark", say: "A language model I trained from scratch. All 50,176 of its numbers are loaded in this tab. It offers the next word and you pick.", live: "/labs/tinygpt/", repo: gh("tinygpt"), stack: "PyTorch and JavaScript" },
  { slug: "nanoscope", name: "nanoscope", kind: "AI research", scene: "side", win: "open tint", say: "I trained a small GPT on children’s stories, then took it apart. Each switch inside it reacts to certain words. Here they are.", live: "/nanoscope/", repo: gh("nanoscope"), stack: "PyTorch and NumPy" },
  { slug: "evalkit", name: "evalkit", kind: "AI testing", scene: "left", win: "open", say: "One AI beat another on 26 questions. Is it better, or just lucky? evalkit draws the test again 5,000 times. Every dot is one draw.", live: "/labs/evalkit/", repo: gh("evalkit"), stack: "Python and JavaScript" },
  { slug: "comeback", name: "Comeback", kind: "Payments", scene: "night", win: "r", say: "It works out why a payment failed and what’s safe to do about it. Drag the amount. No money moves until a person says yes.", live: "https://recoverflow-ten.vercel.app/#demo", repo: gh("recoverflow"), was: "RecoverFlow", stack: "Node.js, Postgres and Razorpay test mode" },
  { slug: "cognispace", name: "CogniSpace", kind: "Workspace", scene: "arch", win: "c", say: "Notes, docs and a sprint board, with an AI editor that shows you every change before it lands. It needs its server, so this one is a recording.", live: "https://cognispace-sigma.vercel.app", repo: gh("cognispace"), stack: "React, Express, MongoDB and Gemini" },
];
export const old = { documind: "footnote", agentgate: "signoff", recoverflow: "comeback" };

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
  ["Full stack", "React, Node.js, Express, MongoDB, Postgres", "cognispace"],
];
export const now = ["Building TinyGPT, a language model from scratch", "Shipping Footnote, answers with exact sources", "Solving Codeforces problems every day", "Looking for an AI or software internship"];
