import { useEffect } from 'react';
import { correctAnswer, optionsOf } from '../utils/quiz.js';

const HELP = { single: 'Elige una respuesta', order: 'Toca las opciones en orden. Toca otra vez para quitarla.', match: 'Elige un servicio para cada tarea' };

/** Pregunta de cualquier tipo. `answer` es una lista de índices originales (ver utils/quiz.js). */
export default function QuestionView({ q, order, answer, onChange, answered = false }) {
  const texts = optionsOf(q);
  const right = correctAnswer(q);
  const need = right.length;

  const toggle = (i) => {
    if (answered) return;
    if (q.type === 'single') return onChange([i]);
    if (answer.includes(i)) return onChange(answer.filter((v) => v !== i));
    if (answer.length < need) onChange([...answer, i]);
  };

  useEffect(() => {
    if (answered || q.type === 'match') return undefined;
    const onKey = (e) => {
      const n = Number(e.key);
      if (n >= 1 && n <= order.length) toggle(order[n - 1]);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const help = q.type === 'multi' ? `Selecciona ${need === 2 ? 'DOS' : need} (llevas ${answer.length})` : HELP[q.type];

  return (
    <div className="ex">
      <h2 className="q-text">{q.q}</h2>
      <p className="q-help">{help}</p>
      {q.type === 'match' ? (
        <div className="pairs">
          {order.map((i) => (
            <div key={i} className="pair" role="group" aria-label={texts[i]}>
              <p>{texts[i]}</p>
              <div className="chips">
                {q.choices.map((c, ci) => {
                  let state = answer[i] === ci ? 'is-selected' : '';
                  if (answered) state = ci === right[i] ? 'is-correct' : answer[i] === ci ? 'is-wrong' : 'is-dim';
                  return (
                    <button
                      key={c}
                      type="button"
                      className={`chip ${state}`}
                      disabled={answered}
                      aria-pressed={answer[i] === ci}
                      onClick={() => onChange(q.pairs.map((_, k) => (k === i ? ci : answer[k] ?? null)))}
                    >
                      {c}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="options options-list">
          {order.map((i, pos) => {
            const picked = answer.indexOf(i);
            let state = picked >= 0 ? 'is-selected' : '';
            if (answered && q.type === 'order') state = picked === i ? 'is-correct' : 'is-wrong';
            else if (answered) state = right.includes(i) ? 'is-correct' : picked >= 0 ? 'is-wrong' : 'is-dim';
            const key = q.type === 'order' ? (picked >= 0 ? picked + 1 : '') : 'ABCDEF'[pos];
            return (
              <button key={i} type="button" className={`option ${state}`} disabled={answered} aria-pressed={picked >= 0} onClick={() => toggle(i)}>
                <span className="option-key">{key}</span>
                <span className="option-label">{texts[i]}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
