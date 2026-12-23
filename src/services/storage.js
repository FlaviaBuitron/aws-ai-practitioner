import { BY_ID } from '../content/index.js';

// Clave propia: en GitHub Pages esta web comparte almacenamiento con Srpski.
const KEY = 'aif.progress.v1';

export function emptyProgress() {
  return {
    answers: {}, // id de pregunta -> true / false (último intento)
    exams: [], // { kind, at, correct, total }
    exam: null, // examen en curso
  };
}

export function loadProgress() {
  try {
    const data = { ...emptyProgress(), ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    // Descarta un examen guardado si ya no existe alguna de sus preguntas.
    if (data.exam && !data.exam.items.every((it) => BY_ID[it.id])) data.exam = null;
    return data;
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    /* almacenamiento lleno o no disponible */
  }
}
