import test from 'node:test';
import assert from 'node:assert/strict';
import { DOMAINS, QUESTIONS, TOPICS } from '../src/content/index.js';
import { optionsOf } from '../src/utils/quiz.js';

test('cada pregunta está completa y sin opciones repetidas', () => {
  for (const q of QUESTIONS) {
    assert.ok(q.q && q.why, q.id);
    assert.ok(DOMAINS[q.d], q.id);
    const opts = optionsOf(q);
    assert.equal(new Set(opts).size, opts.length, `opciones repetidas en ${q.id}`);
    if (q.type === 'single') assert.equal(opts.length, 4, q.id);
    if (q.type === 'multi') assert.ok(opts.length >= 5, q.id);
    if (q.type === 'match') assert.ok(q.pairs.every(([, c]) => q.choices[c]), q.id);
  }
});

test('no hay enunciados ni tarjetas repetidos', () => {
  const texts = QUESTIONS.map((q) => q.q);
  assert.equal(new Set(texts).size, texts.length);
  const fronts = TOPICS.flatMap((t) => t.cards.map((c) => c.front));
  assert.equal(new Set(fronts).size, fronts.length);
});

test('están las 20 preguntas del simulacro original', () => {
  const mocks = QUESTIONS.filter((q) => q.mock).map((q) => q.mock).sort((a, b) => a - b);
  assert.deepEqual(mocks, Array.from({ length: 20 }, (_, i) => i + 1));
});

test('la respuesta correcta no se delata por ser siempre la más larga', () => {
  const singles = QUESTIONS.filter((q) => q.type === 'single');
  const longest = singles.filter((q) => q.no.every((o) => o.length < q.ok[0].length)).length;
  assert.ok(longest / singles.length < 0.45, `${longest} de ${singles.length}`);
});
