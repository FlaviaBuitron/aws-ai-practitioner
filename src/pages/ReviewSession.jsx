import { useCallback, useEffect, useState } from 'react';
import { BY_ID, TOOL_QUESTIONS, TOPICS } from '../content/index.js';
import { useProgress } from '../hooks/useProgress.jsx';
import { answerText, correctAnswer, isComplete, isCorrect, makeOrder, shuffle } from '../utils/quiz.js';
import { navigate } from '../router.js';
import QuestionView from '../components/QuestionView.jsx';
import Finish from '../components/Finish.jsx';
import { CheckIcon, CloseIcon } from '../components/Icons.jsx';

function getSession(id, failedIds) {
  if (id === 'herramientas') return { title: '¿Qué herramienta uso?', questions: shuffle(TOOL_QUESTIONS).slice(0, 15) };
  if (id === 'fallos') return { title: 'Mis fallos', questions: shuffle(failedIds.map((f) => BY_ID[f])) };
  const topic = TOPICS.find((t) => t.id === id);
  return { title: topic?.title, questions: shuffle(topic?.questions || []) };
}

export default function ReviewSession({ sessionId }) {
  const { failedIds, recordAnswer } = useProgress();
  const [session] = useState(() => getSession(sessionId, failedIds));
  const [steps, setSteps] = useState(() => session.questions.map((q) => ({ q, order: makeOrder(q) })));
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState([]);
  const [result, setResult] = useState(null); // null | true | false
  const [hits, setHits] = useState(0);
  const exit = () => navigate('/repaso');

  const step = steps[index];
  const total = session.questions.length;

  const check = useCallback(() => {
    const ok = isCorrect(step.q, answer);
    setResult(ok);
    if (step.retry) return;
    recordAnswer(step.q.id, ok);
    if (ok) setHits((h) => h + 1);
    else setSteps((s) => [...s, { q: step.q, order: makeOrder(step.q), retry: true }]);
  }, [step, answer, recordAnswer]);

  const next = useCallback(() => {
    setIndex((i) => i + 1);
    setAnswer([]);
    setResult(null);
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!step) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      if (result !== null) next();
      else if (isComplete(step.q, answer)) check();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, result, answer, next, check]);

  if (!total) {
    return (
      <Finish value="✓" title="No hay preguntas aquí">
        <button type="button" className="btn btn-primary btn-lg" onClick={exit}>Volver a Repaso</button>
      </Finish>
    );
  }
  if (!step) {
    const pct = Math.round((hits / total) * 100);
    return (
      <Finish value={`${pct}%`} ok={pct >= 70} title="¡Repaso completado!">
        <p className="muted">{session.title}</p>
        <p>Aciertos a la primera: <b>{hits}</b> de <b>{total}</b></p>
        <button type="button" className="btn btn-primary btn-lg" onClick={exit}>Continuar</button>
      </Finish>
    );
  }

  const { q } = step;
  return (
    <div className="player">
      <div className="player-top">
        <button type="button" className="icon-btn" onClick={() => (index === 0 || window.confirm('¿Salir del repaso? Lo que has respondido queda guardado.')) && exit()} aria-label="Salir">
          <CloseIcon size={24} />
        </button>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${Math.max((index / steps.length) * 100, 2)}%` }} />
        </div>
        <span className="player-count">{index + 1}/{steps.length}</span>
      </div>
      <div className="player-body">
        {step.retry && <div className="retry-tag">Repaso de un error</div>}
        <div className="player-stage" key={index}>
          <QuestionView q={q} order={step.order} answer={answer} onChange={setAnswer} answered={result !== null} />
        </div>
      </div>
      <div className={`feedback-bar ${result === null ? '' : result ? 'is-correct' : 'is-wrong'}`}>
        <div className="feedback-inner">
          <div className="feedback-msg" role="status">
            {result !== null && (
              <>
                <span className="feedback-icon">{result ? <CheckIcon size={26} /> : <CloseIcon size={26} />}</span>
                <div>
                  <div className="feedback-title">{result ? '¡Correcto!' : 'Respuesta correcta:'}</div>
                  {!result && q.type !== 'match' && <div className="feedback-solution">{answerText(q, correctAnswer(q)).join(' · ')}</div>}
                  <div className="feedback-explain">{q.why}</div>
                </div>
              </>
            )}
          </div>
          <div className="feedback-actions">
            {result === null ? (
              <button type="button" className="btn btn-primary btn-lg" disabled={!isComplete(q, answer)} onClick={check}>Comprobar</button>
            ) : (
              <button type="button" className={`btn btn-lg ${result ? 'btn-success' : 'btn-danger'}`} onClick={next}>Continuar</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
