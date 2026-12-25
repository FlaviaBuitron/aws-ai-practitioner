import test from 'node:test';
import assert from 'node:assert/strict';
import { backupFileName, parseBackup, serializeProgress } from '../src/utils/backup.js';
import { createExam } from '../src/utils/exam.js';
import { QUESTIONS } from '../src/content/index.js';

const now = new Date(2026, 11, 25, 10, 0);
const sample = () => ({
  answers: { [QUESTIONS[0].id]: true, [QUESTIONS[1].id]: false },
  exams: [{ kind: 'mixto', at: 100, correct: 15, total: 20 }],
  exam: createExam('oficial', 1000),
});
const wrap = (progress, extra = {}) => JSON.stringify({ app: 'aif-c01', kind: 'progress', version: 1, progress, ...extra });
const changed = (change) => {
  const p = sample();
  change(p);
  return wrap(p);
};

test('exportar e importar devuelve el mismo progreso, con simulacro a medias o sin él', () => {
  for (const kind of ['aws20', 'mixto', 'oficial', null]) {
    const p = { ...sample(), exam: kind && createExam(kind) };
    assert.deepEqual(parseBackup(serializeProgress(p, now)), p);
  }
});

test('el nombre del archivo lleva la fecha local', () => {
  assert.equal(backupFileName(now), 'ai-practitioner-progreso-2026-12-25.json');
});

test('si el simulacro a medias tiene una pregunta retirada, se importa lo demás', () => {
  const p = parseBackup(changed((x) => (x.exam.items[0].id = 'ya-no-existe-1')));
  assert.equal(p.exam, null);
  assert.deepEqual(p.answers, sample().answers);
});

test('rechaza archivos ajenos, rotos o con datos corruptos', () => {
  const bad = [
    '', 'hola', 'null', '[]', '{"nombre":"otra cosa"}',
    wrap(sample(), { version: 2 }),
    wrap(sample(), { app: 'srpski' }),
    wrap(null),
    wrap({}),
    changed((p) => (p.answers = [])),
    changed((p) => (p.answers.x = 'sí')),
    changed((p) => (p.exams = {})),
    changed((p) => (p.exams[0].kind = 'otro')),
    changed((p) => (p.exams[0].total = 0)),
    changed((p) => (p.exam = 'x')),
    changed((p) => (p.exam.index = 65)),
    changed((p) => (p.exam.deadline = null)),
    changed((p) => (p.exam.items = [])),
    changed((p) => (p.exam.items[0].order = [99])),
    changed((p) => (p.exam.items[0].answer = null)),
  ];
  for (const text of bad) assert.throws(() => parseBackup(text), /copia de progreso/, text.slice(0, 60));
});
