import test from 'node:test';
import assert from 'node:assert/strict';
import { BY_ID, QUESTIONS } from '../src/content/index.js';
import { correctAnswer, isComplete, isCorrect, makeOrder } from '../src/utils/quiz.js';
import { EXAMS, createExam, domainCounts, gradeExam, pickQuestions } from '../src/utils/exam.js';

test('la solución de cada pregunta se corrige como correcta', () => {
  for (const q of QUESTIONS) assert.ok(isCorrect(q, correctAnswer(q)), q.id);
});

test('múltiple: da igual el orden, pero deben ser todas', () => {
  const q = QUESTIONS.find((x) => x.type === 'multi');
  assert.ok(isCorrect(q, [1, 0]));
  assert.ok(!isCorrect(q, [0]));
  assert.ok(!isCorrect(q, [0, 2]));
});

test('ordenar: el orden importa y nunca aparece resuelto', () => {
  const q = QUESTIONS.find((x) => x.type === 'order');
  assert.ok(!isCorrect(q, [...correctAnswer(q)].reverse()));
  for (let i = 0; i < 200; i++) assert.notDeepEqual(makeOrder(q), correctAnswer(q));
});

test('relacionar: incompleta hasta responder todas las tareas', () => {
  const q = QUESTIONS.find((x) => x.type === 'match');
  assert.ok(!isComplete(q, [0, null, 1, 0]));
  assert.ok(!isCorrect(q, []));
});

test('los exámenes tienen el número y el reparto de preguntas esperados', () => {
  assert.deepEqual(domainCounts(20), { 1: 4, 2: 5, 3: 5, 4: 3, 5: 3 });
  assert.deepEqual(domainCounts(65), { 1: 13, 2: 16, 3: 18, 4: 9, 5: 9 });
  for (const kind of Object.keys(EXAMS)) {
    const ids = pickQuestions(kind).map((q) => q.id);
    assert.equal(ids.length, EXAMS[kind].count);
    assert.equal(new Set(ids).size, ids.length);
  }
  assert.deepEqual(pickQuestions('aws20').map((q) => q.mock), Array.from({ length: 20 }, (_, i) => i + 1));
});

test('la nota cuenta aciertos y las preguntas en blanco como fallo', () => {
  const exam = createExam('mixto');
  exam.items.slice(0, 5).forEach((it) => { it.answer = correctAnswer(BY_ID[it.id]); });
  const r = gradeExam(exam, BY_ID);
  assert.equal(r.correct, 5);
  assert.equal(r.total, 20);
  assert.equal(Object.values(r.domains).reduce((s, d) => s + d.total, 0), 20);
});
