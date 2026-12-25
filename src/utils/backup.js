// Copia del progreso en un archivo, para pasarlo de un dispositivo a otro.
import { BY_ID } from '../content/index.js';
import { emptyProgress } from '../services/storage.js';
import { EXAMS } from './exam.js';
import { makeOrder } from './quiz.js';

const APP = 'aif-c01';

export function backupFileName(now) {
  const two = (n) => String(n).padStart(2, '0');
  return `ai-practitioner-progreso-${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}.json`;
}

export function serializeProgress(progress, now) {
  return JSON.stringify({ app: APP, kind: 'progress', version: 1, exportedAt: now.toISOString(), progress });
}

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isKind = (k) => typeof k === 'string' && Object.hasOwn(EXAMS, k);
const isResult = (e) => isObject(e) && isKind(e.kind) && [e.at, e.correct, e.total].every(Number.isFinite) && e.total > 0;
const isIndex = (v) => v === null || (Number.isInteger(v) && v >= 0);
const sorted = (list) => JSON.stringify([...list].sort((a, b) => a - b));

function isItem(it) {
  if (!isObject(it) || !Array.isArray(it.answer) || !it.answer.every(isIndex)) return false;
  if (!Object.hasOwn(BY_ID, it.id)) return true; // pregunta retirada: se descarta el examen, no la copia
  return Array.isArray(it.order) && sorted(it.order) === sorted(makeOrder(BY_ID[it.id]));
}

function isExam(e) {
  if (e === null) return true;
  return isObject(e) && isKind(e.kind) && Number.isFinite(e.deadline) && Array.isArray(e.items) && e.items.every(isItem) && Number.isInteger(e.index) && e.index >= 0 && e.index < e.items.length;
}

function isProgress(p) {
  if (!isObject(p) || !isObject(p.answers) || !Array.isArray(p.exams)) return false;
  return Object.values(p.answers).every((v) => typeof v === 'boolean') && p.exams.every(isResult) && isExam(p.exam);
}

export function parseBackup(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = null;
  }
  if (data?.app !== APP || data.kind !== 'progress') throw new Error('Este archivo no es una copia de progreso de esta web.');
  if (data.version !== 1) throw new Error('Esta copia de progreso es de una versión que la web no reconoce.');
  if (!isProgress(data.progress)) throw new Error('La copia de progreso está dañada y no se ha importado.');
  const { answers, exams, exam } = data.progress;
  return { ...emptyProgress(), answers, exams, exam: exam?.items.every((it) => Object.hasOwn(BY_ID, it.id)) ? exam : null };
}
