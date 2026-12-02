import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const A = require('../ask.js');
const ix = A.buildIndex(A.PASSAGES);

test('the site eval: right source first for at least 90% of answerable questions', () => {
  const r = A.runEval(ix);
  assert.ok(r.recall1 >= 0.9, `recall@1 was ${r.recall1}`);
  assert.ok(r.recall3 >= 0.95, `recall@3 was ${r.recall3}`);
});

test('never answers a question that is not in the notes', () => {
  const r = A.runEval(ix);
  assert.equal(r.falseAnswers, 0);
  for (const q of ['Does he know Docker?', 'Who is the CEO?', 'What is the capital of France?', 'asdfgh qwerty', '', '???'])
    assert.equal(A.answer(ix, q).refused, true, q);
});

test('answers are quoted from the top passage, not invented', () => {
  for (const c of A.EVAL.filter(c => !c.refuse)) {
    const r = A.answer(ix, c.q);
    for (const s of r.sentences) assert.ok(r.hits[0].p.text.includes(s), `${c.q}: "${s}" is not in the passage`);
  }
});

test('highlight escapes HTML and marks only matched words', () => {
  const h = A.highlight('<img src=x onerror=alert(1)> RAG & recall', A.tokens('recall'));
  assert.ok(!h.includes('<img'));
  assert.match(h, /<mark>recall<\/mark>/);
  assert.ok(h.includes('&amp;'));
});

test('every passage links somewhere on the page and nothing claims TypeScript', () => {
  for (const p of A.PASSAGES) {
    assert.match(p.link, /^#/);
    assert.ok(!/typescript/i.test(p.text), p.id);
  }
});

test('fast enough to run as you type', () => {
  const t = performance.now();
  for (let i = 0; i < 200; i++) A.answer(ix, 'How does AgentGate stop prompt injection attacks?');
  assert.ok((performance.now() - t) / 200 < 5, 'over 5 ms per question');
});
