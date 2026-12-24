// The products, in the order they appear. Every figure here comes from a test run or a README in that repo.
const gh = (r) => "https://github.com/karthik1122-code/" + r;
export const products = [
  { slug: "signoff", when: "Oct to Dec 2026", cut: [10.2, 15.95, 13.2], name: "Signoff", kind: "AI agent security", tone: "light", say: "It checks every tool call an AI agent makes before it runs. Of my 44 attacks, 37 were blocked and seven were held for a person.", live: "https://agentgate-lake.vercel.app", repo: gh("signoff"), was: "AgentGate", stack: "Node.js and Postgres" },
  { slug: "kvstore", when: "December 2026", cut: [10.0, 17.9, 13.4], name: "kvstore", kind: "Database", tone: "light", say: "A database I wrote in C++ that you can kill halfway through a write. In 20 forced kills it has lost nothing it confirmed.", live: "/labs/kvstore/", repo: gh("kvstore"), stack: "C++17, CMake and WebAssembly" },
  { slug: "tinygpt", when: "December 2026", cut: [1.2, 8.9, 4.3], name: "TinyGPT", kind: "Language model", tone: "sky", say: "A language model I trained from scratch. All 50,176 of its numbers load in your browser. It offers the next word and you pick.", live: "/labs/tinygpt/", repo: gh("tinygpt"), stack: "PyTorch and JavaScript" },
  { slug: "nanoscope", when: "December 2026", cut: [7.1, 15.9, 9.6], name: "nanoscope", kind: "AI research", tone: "light", say: "I trained a small GPT on children’s stories, then took it apart. Each switch inside it reacts to certain words.", live: "/nanoscope/", repo: gh("nanoscope"), stack: "PyTorch and NumPy" },
  { slug: "footnote", when: "Oct to Dec 2026", cut: [4.0, 11.9, 10.35], name: "Footnote", kind: "Search with sources", tone: "light", say: "It answers from the Express 5 docs and marks the sentence it used. If the docs don’t say, neither does it.", live: "https://documind-opal-alpha.vercel.app", repo: gh("footnote"), was: "DocuMind", stack: "Node.js, with Postgres for accounts" },
  { slug: "comeback", when: "Aug to Dec 2026", cut: [13.7, 19.7, 16.9], name: "Comeback", kind: "Payments", tone: "light", say: "It works out why a payment failed and what’s safe to do about it. No money moves until a person says yes.", live: "https://recoverflow-ten.vercel.app/#demo", repo: gh("comeback"), was: "RecoverFlow", stack: "Node.js, Postgres and Razorpay test mode" },
  { slug: "evalkit", when: "December 2026", cut: [9.6, 16.0, 12.6], name: "evalkit", kind: "AI testing", tone: "light", say: "One AI beat another on 26 questions. Better, or just lucky? evalkit draws the test again 5,000 times to find out.", live: "/labs/evalkit/", repo: gh("evalkit"), stack: "Python and JavaScript" },
  { slug: "dogear", when: "Sep to Dec 2026", cut: [10.6, 15.2, 11.8], name: "Dogear", kind: "Notes and tasks", tone: "light", say: "Fold a line in your notes and it becomes a task, with the person and the date already on it.", live: "https://cognispace-sigma.vercel.app", repo: gh("dogear"), was: "CogniSpace", stack: "React, Express, MongoDB and Gemini" },
];
export const old = { documind: "footnote", agentgate: "signoff", recoverflow: "comeback", cognispace: "dogear" };

/** Each stop on the street: when, where, as what, and what came of it. */
export const road = [
  ["2 months in 2024", "T-Works", "Prototype developer", "Worked on street lights that decide when to switch on. I calibrated the sensors, wired the hardware and got it online."],
  ["4 months in 2024", "Airbac Labs", "Student intern", "Learned Python and machine learning by building models that predict stock prices."],
  ["August 2024", "Rubaroo", "Volunteer", "Ran sessions about careers in science and technology for more than 100 students."],
  ["2025 to 2029", "NIAT, Hyderabad", "B.Tech, Computer Science (AI/ML)", "9.52 SGPA in semester 3."],
  ["2026", "Eight products", "Built, tested and online", "The ones you just scrolled past."],
];
/** Pull requests to projects that aren't mine. The page asks GitHub for the state, so "in review" turns into "merged" by itself.
 * @type {Array<[string, string, number, string]>} */
export const pulls = [
  ["OpenTelemetry", "open-telemetry/opentelemetry-python-contrib", 5519, "Tests for its CLI tracing"],
  ["OpenTelemetry", "open-telemetry/opentelemetry-python-contrib", 5524, "Same tests, async version"],
  ["Kubeflow", "kubeflow/sdk", 1116, "Tests for its tuning helpers"],
];
/** Every skill, with the products whose code uses it. One without a product is coursework or everyday work.
 * @type {Array<[string, string[][]]>} */
export const skills = [
  ["Languages", [["Python", "tinygpt", "nanoscope", "evalkit"], ["C++", "kvstore"], ["JavaScript", "footnote", "signoff", "comeback", "dogear"], ["SQL", "signoff", "comeback", "footnote"], ["HTML and CSS", "dogear", "footnote"]]],
  ["Generative AI", [["RAG", "footnote", "dogear"], ["LLM APIs", "footnote", "dogear", "signoff"], ["Agent safety", "signoff"], ["Prompt-injection defence", "footnote", "signoff"], ["Streaming answers", "footnote", "dogear"]]],
  ["Machine learning", [["PyTorch", "tinygpt", "nanoscope"], ["Transformers from scratch", "tinygpt"], ["Interpretability", "nanoscope"], ["Evaluation", "evalkit", "footnote"], ["Search ranking", "footnote"]]],
  ["Backend", [["Node.js", "signoff", "comeback", "footnote", "dogear"], ["Express", "dogear"], ["PostgreSQL", "signoff", "comeback", "footnote"], ["MongoDB", "dogear"], ["Accounts and roles", "signoff", "comeback", "dogear"], ["Webhooks", "comeback"]]],
  ["Systems", [["Storage engines", "kvstore"], ["Crash recovery", "kvstore"], ["Concurrency", "kvstore", "comeback"], ["WebAssembly", "kvstore"]]],
  ["Frontend", [["React", "dogear"], ["Next.js"], ["Tailwind CSS", "dogear"], ["GSAP"], ["Canvas"]]],
  ["Tools", [["Git"], ["GitHub Actions", "kvstore", "signoff", "dogear"], ["Docker", "signoff", "comeback", "footnote"], ["Playwright", "footnote", "dogear"], ["Vercel"], ["Render"]]],
  ["Coursework", [["Data structures and algorithms"], ["Databases"], ["Operating systems"], ["Networks"]]],
];
/** The two products whose servers sleep when idle: Signoff and Dogear. */
export const servers = ["https://agentgate-api-hbbt.onrender.com/api/health", "https://cognispace-h5c9.onrender.com/health"];
