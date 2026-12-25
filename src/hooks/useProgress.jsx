import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { emptyProgress, loadProgress, saveProgress } from '../services/storage.js';
import { BY_ID } from '../content/index.js';

const ProgressContext = createContext(null);

export function ProgressProvider({ children }) {
  const [progress, setProgress] = useState(loadProgress);
  useEffect(() => saveProgress(progress), [progress]);

  const recordAnswer = useCallback((id, correct) => setProgress((p) => ({ ...p, answers: { ...p.answers, [id]: correct } })), []);
  const setExam = useCallback((exam) => setProgress((p) => ({ ...p, exam: typeof exam === 'function' ? exam(p.exam) : exam })), []);
  const finishExam = useCallback(
    (kind, result) =>
      setProgress((p) => ({
        answers: { ...p.answers, ...Object.fromEntries(result.rows.map((r) => [r.id, r.correct])) },
        exams: [{ kind, at: Date.now(), correct: result.correct, total: result.total }, ...p.exams].slice(0, 30),
        exam: null,
      })),
    []
  );
  const importProgress = useCallback((imported) => setProgress(imported), []);
  const reset = useCallback(() => setProgress(emptyProgress()), []);

  const failedIds = useMemo(() => Object.keys(progress.answers).filter((id) => progress.answers[id] === false && BY_ID[id]), [progress.answers]);

  const value = { progress, failedIds, recordAnswer, setExam, finishExam, importProgress, reset };
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export const useProgress = () => useContext(ProgressContext);

export function questionStats(answers, questions) {
  const done = questions.filter((q) => answers[q.id]).length;
  return { done, total: questions.length, pct: Math.round((done / questions.length) * 100) };
}
