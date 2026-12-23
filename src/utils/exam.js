import { DOMAINS, QUESTIONS } from '../content/index.js';
import { isCorrect, makeOrder, shuffle } from './quiz.js';

export const EXAMS = {
  aws20: { title: 'Simulacro de tu PDF', count: 20, minutes: 28, sub: 'Las 20 preguntas originales, en su orden.' },
  mixto: { title: 'Simulacro mixto', count: 20, minutes: 28, sub: '20 preguntas al azar de todos los temas. Cambia cada vez.' },
  oficial: { title: 'Formato oficial', count: 65, minutes: 90, sub: '65 preguntas en 90 minutos, con el peso real de cada dominio.' },
};
export const PASS = 0.7;

/** Reparte n preguntas entre dominios según su peso (restos mayores). */
export function domainCounts(n) {
  const rows = Object.entries(DOMAINS).map(([d, { weight }]) => ({ d, n: Math.floor(n * weight + 1e-9), rest: (n * weight) % 1 }));
  let left = n - rows.reduce((s, r) => s + r.n, 0);
  for (const r of [...rows].sort((a, b) => b.rest - a.rest)) if (left-- > 0) r.n += 1;
  return Object.fromEntries(rows.map((r) => [r.d, r.n]));
}

export function pickQuestions(kind) {
  if (kind === 'aws20') return QUESTIONS.filter((q) => q.mock).sort((a, b) => a.mock - b.mock);
  // El examen oficial solo tiene preguntas de opción única o múltiple.
  const pool = kind === 'oficial' ? QUESTIONS.filter((q) => q.type === 'single' || q.type === 'multi') : QUESTIONS;
  const picked = Object.entries(domainCounts(EXAMS[kind].count)).flatMap(([d, n]) => shuffle(pool.filter((q) => q.d === Number(d))).slice(0, n));
  return shuffle(picked);
}

/** Examen en curso: se guarda entero para poder continuarlo si el móvil cierra la app. */
export function createExam(kind, now = Date.now()) {
  return {
    kind,
    deadline: now + EXAMS[kind].minutes * 60_000,
    index: 0,
    items: pickQuestions(kind).map((q) => ({ id: q.id, order: makeOrder(q), answer: [] })),
  };
}

export function gradeExam(exam, byId) {
  const rows = exam.items.map((it) => ({ ...it, q: byId[it.id], correct: isCorrect(byId[it.id], it.answer) }));
  const domains = {};
  for (const r of rows) {
    const d = (domains[r.q.d] ||= { correct: 0, total: 0 });
    d.total += 1;
    if (r.correct) d.correct += 1;
  }
  const correct = rows.filter((r) => r.correct).length;
  return { rows, domains, correct, total: rows.length, score: correct / rows.length };
}
