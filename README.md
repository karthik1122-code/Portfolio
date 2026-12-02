# Karthik Uppari: portfolio

![Portfolio preview](og.png)

Live site: **https://karthikuppari.vercel.app**

Portfolio of **Karthik Uppari**, a B.Tech CS (AI/ML) student at NIAT, Hyderabad, building AI products and full-stack systems. Open to AI/ML and software engineering internships.

## Ask my work

The first screen is a search box. Ask anything about my projects and it answers with sentences quoted from my notes, with the source passages and their scores underneath. Every word in those notes is drawn behind the headline; matching words light up as you type, and the passage an answer came from lights up when you ask.

How it works (`ask.js`):

- About 30 short passages written from my case studies, résumé and products.
- Questions are tokenised with a light stemmer and expanded with a small synonym table (for example "RAG" to "retrieval augmented").
- Passages are ranked with BM25. The answer is the one or two sentences of the top passage that share the most terms with the question.
- If less than 60% of the question's words are covered, it refuses instead of guessing.
- No language model and no API call: it runs in the browser in a few milliseconds and can only quote what I wrote.

## Grade this page

The search ships with its own test set: 24 recruiter-style questions with a known right source and 6 it must refuse. The **Run the eval** button runs all of them in the browser and reports recall@1, recall@3, refusals and total time.

I tuned the synonym table on these same questions, so the score is a regression test that keeps the search honest, not a benchmark. The page says so next to the numbers.

## Projects featured

| Project | What it is | Links |
| --- | --- | --- |
| DocuMind | Evaluation-first RAG over the Express 5 docs | [Code](https://github.com/karthik1122-code/documind) · [Live](https://documind-opal-alpha.vercel.app) |
| AgentGate | Policy gate and approval runtime for AI agent tool calls | [Code](https://github.com/karthik1122-code/agentgate) · [Live](https://agentgate-lake.vercel.app) |
| CogniSpace | AI workspace: notes to tasks, answers with citations | [Code](https://github.com/karthik1122-code/cognispace) · [Live](https://cognispace-sigma.vercel.app) |
| Lighter | Chrome extension for AI chat power users | [Live](https://uselighter.app) |
| RecoverFlow | Policy-first recovery for failed Razorpay payments | [Code](https://github.com/karthik1122-code/recoverflow) · [Live](https://recoverflow-0qjg.onrender.com) |
| SpendLog | Full-stack expense ledger | [Code](https://github.com/karthik1122-code/spendlog) · [Live](https://spendlog-e525.onrender.com) |

Each project opens a case study (deep links like `#/work/agentgate`): the problem, the decision, the result, what I would do differently, a narrated walkthrough, and an architecture diagram.

## Tech

Plain HTML, CSS and JavaScript. No framework, no build step and no runtime dependencies; fonts load from Google Fonts.

- `index.html`: the page.
- `site.css`: styles, light and dark themes, reduced-motion support.
- `site.js`: product rows, case studies, the word wall, the eval runner and the page meter.
- `ask.js`: the search engine and its test set. It runs in the browser and in Node.

## Tests

```bash
npm test
```

They check that the search finds the right source for at least 90% of the test questions, never answers an out-of-scope question, only quotes sentences that exist in the passage, escapes HTML when highlighting, and stays under 5 ms per question.

## Accessibility

Keyboard navigation (press `/` to jump to the search), a skip link, a focus-trapped case-study dialog, `prefers-reduced-motion` and colour-scheme support. axe-core reports no violations.
