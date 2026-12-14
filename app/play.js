// Short summaries of the public Express 5 response API. The demo ranks these local notes.
const docs = [
  [
    "res.headersSent",
    "Check whether the response headers have already been sent. This boolean changes after the server sends its headers.",
  ],
  [
    "res.attachment",
    "Mark a response as a file attachment for download. Passing a filename also sets the content type from its extension.",
  ],
  [
    "res.cookie",
    "Set a cookie on the response. Options include its expiration date, domain, path and whether it requires HTTPS.",
  ],
  [
    "res.clearCookie",
    "Clear a cookie by name. Use the same cookie options used when setting it, except for the expiration settings.",
  ],
  [
    "res.locals",
    "Store variables for templates during one request. Each request gets its own locals.",
  ],
  [
    "res.append",
    "Append a value to a response header. If the header does not exist, Express creates it.",
  ],
];
const stop = new Set(
  "how do does i we a an is of on for by have to the it its what which can are my in with as from when already".split(
    " ",
  ),
);
const terms = (text) =>
  (text.toLowerCase().match(/[a-z0-9]+/g) || []).filter((t) => !stop.has(t));
const corpus = docs.map(([name, note]) => ({
  name,
  note,
  terms: terms(name + " " + note),
}));
const average =
  corpus.reduce((sum, doc) => sum + doc.terms.length, 0) / corpus.length;

function rank(query) {
  const words = [...new Set(terms(query))];
  return corpus
    .map((doc) => {
      let score = 0;
      for (const term of words) {
        const count = doc.terms.filter((word) => word === term).length;
        if (!count) continue;
        const frequency = corpus.filter((row) =>
          row.terms.includes(term),
        ).length;
        const idf = Math.log(
          1 + (corpus.length - frequency + 0.5) / (frequency + 0.5),
        );
        score +=
          (idf * count * 2.2) /
          (count + 1.2 * (0.25 + (0.75 * doc.terms.length) / average));
      }
      return { ...doc, score };
    })
    .filter((doc) => doc.score > 0)
    .sort((a, b) => b.score - a.score);
}

const presets = [
  ["Headers", "Have the headers already been sent?"],
  ["Downloads", "How do I download a file attachment?"],
  ["Outside the corpus", "How do planets orbit?"],
];

export function mount(root) {
  root.innerHTML = `<style>
    .lab{color:var(--paper);border-block:1px solid var(--line);padding:30px 0;font-family:inherit;text-align:left}
    .lab *{box-sizing:border-box}
    .lab label,.lab small{font:500 12px/1.45 var(--mono);letter-spacing:.025em;color:var(--paper)}
    .lab form{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}
    .lab input,.lab button{font:inherit;border-radius:0}
    .lab input{min-width:0;flex:1 1 180px;background:#fff;border:1px solid #777;color:var(--paper);padding:10px 12px}
    .lab button{min-height:40px;cursor:pointer}
    .lab form button{color:white;background:var(--paper);border:0;padding:8px 18px;font-weight:650}
    .lab .choices{display:flex;align-items:center;flex-wrap:wrap;gap:4px 14px}
    .lab .choices button{background:transparent;color:var(--paper);border:0;padding:3px 0;font-size:13px;text-decoration:underline;text-underline-offset:4px}
    .lab :focus-visible{outline:2px solid var(--hot);outline-offset:3px}
    .lab .matches{margin-top:14px;border-top:1px solid var(--line);padding-top:14px}
    .lab .result{padding:12px 0;border-bottom:1px solid var(--line)}
    .lab .result .passage-head{position:static;display:flex;justify-content:space-between;align-items:baseline;gap:10px;background:none;padding:0}
    .lab a{font:600 15px/1.4 var(--mono);color:var(--paper);text-decoration:underline;text-underline-offset:4px}
    .lab p{margin:7px 0 0;color:var(--paper);font-family:inherit;font-size:15px;line-height:1.6}
    .lab mark{background:transparent;color:var(--hot);font-weight:650}
    .lab details{padding-top:12px;color:#62625e;font-size:13px}.lab summary{cursor:pointer}
  </style>
  <label>Search six Express 5 API notes</label>
  <form><input type="search" aria-label="Search six Express 5 API notes" maxlength="240" autocomplete="off"><button>Search</button></form>
  <div class="choices"></div><div class="matches" aria-live="polite" aria-atomic="true"></div>
  <details><summary>How ranking works</summary><p>BM25 ranks exact word matches across these six local notes. Rare words carry more weight. Scores use k₁ = 1.2 and b = 0.75. The top two matches appear below the query.</p></details>`;
  const input = root.querySelector("input");
  const output = root.querySelector(".matches");
  const node = (tag, value) =>
    Object.assign(document.createElement(tag), { textContent: value });
  function search() {
    const results = rank(input.value);
    const words = new Set(terms(input.value));
    output.replaceChildren(
      node(
        "small",
        results.length ? "Ranked passages · Express 5" : "No matching passage",
      ),
    );
    if (!results.length)
      output.append(
        node(
          "p",
          input.value.trim()
            ? "No searchable words match this small corpus. Try a question about headers or cookies."
            : "Enter a search term or choose an example.",
        ),
      );
    for (const doc of results.slice(0, 2)) {
      const row = document.createElement("div");
      row.className = "result";
      const header = document.createElement("div");
      header.className = "passage-head";
      const link = node("a", doc.name + " ↗");
      link.href =
        "https://expressjs.com/en/5x/api/response/#:~:text=" +
        encodeURIComponent(doc.name);
      header.append(link, node("small", "BM25 " + doc.score.toFixed(2)));
      const body = document.createElement("p");
      for (const token of doc.note.split(/([a-z0-9]+)/gi)) {
        body.append(
          words.has(token.toLowerCase())
            ? node("mark", token)
            : document.createTextNode(token),
        );
      }
      row.append(header, body);
      output.append(row);
    }
  }
  root.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    search();
  });
  for (const [label, query] of presets) {
    const button = node("button", label);
    button.type = "button";
    button.addEventListener("click", () => {
      input.value = query;
      search();
    });
    root.querySelector(".choices").append(button);
  }
  input.value = presets[0][1];
  search();
}
