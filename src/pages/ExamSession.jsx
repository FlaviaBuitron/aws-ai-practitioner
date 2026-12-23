import { useCallback, useEffect, useState } from 'react';
import { BY_ID, DOMAINS } from '../content/index.js';
import { useProgress } from '../hooks/useProgress.jsx';
import { EXAMS, PASS, gradeExam } from '../utils/exam.js';
import { answerText, correctAnswer, isComplete } from '../utils/quiz.js';
import { navigate } from '../router.js';
import QuestionView from '../components/QuestionView.jsx';
import { CloseIcon } from '../components/Icons.jsx';

const exit = () => navigate('/simulacro');
const clock = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export default function ExamSession() {
  const { progress, setExam, finishExam } = useProgress();
  const exam = progress.exam;
  const [result, setResult] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [overview, setOverview] = useState(false);

  const finish = useCallback(() => {
    const graded = gradeExam(exam, BY_ID);
    setResult({ ...graded, kind: exam.kind });
    finishExam(exam.kind, graded);
    window.scrollTo(0, 0);
  }, [exam, finishExam]);

  useEffect(() => {
    if (!exam) return undefined;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [!exam]);

  const left = exam ? exam.deadline - now : 0;
  useEffect(() => {
    if (exam && left <= 0) finish();
  }, [exam, left, finish]);

  if (result) return <Results result={result} />;
  if (!exam) {
    return (
      <div className="page-loading">
        <div>
          <h2>No hay ningún simulacro en marcha</h2>
          <button type="button" className="btn btn-primary" onClick={exit}>Ver simulacros</button>
        </div>
      </div>
    );
  }

  const { index, items } = exam;
  const item = items[index];
  const q = BY_ID[item.id];
  const last = index === items.length - 1;
  const blanks = items.filter((it) => !isComplete(BY_ID[it.id], it.answer)).length;

  const go = (i) => {
    setExam((e) => ({ ...e, index: i }));
    setOverview(false);
    window.scrollTo(0, 0);
  };
  const setAnswer = (answer) => setExam((e) => ({ ...e, items: e.items.map((it, i) => (i === index ? { ...it, answer } : it)) }));
  const askFinish = () => {
    const msg = blanks ? `Te ${blanks === 1 ? 'queda 1 pregunta' : `quedan ${blanks} preguntas`} sin responder. ¿Terminar igualmente?` : '¿Terminar y ver la nota?';
    if (window.confirm(msg)) finish();
  };

  return (
    <div className="player">
      <div className="player-top">
        <button type="button" className="icon-btn" onClick={() => window.confirm('¿Salir? Podrás continuar, pero el tiempo sigue corriendo.') && exit()} aria-label="Salir">
          <CloseIcon size={24} />
        </button>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${((items.length - blanks) / items.length) * 100}%` }} />
        </div>
        <span className={`player-count timer ${left < 120_000 ? 'red' : ''}`}>{clock(left)}</span>
      </div>
      <div className="player-body">
        <div className="player-stage" key={overview ? 'overview' : index}>
          {overview ? (
            <>
              <h2>Todas las preguntas</h2>
              <p className="muted">Toca un número para ir a esa pregunta. En azul, las respondidas.</p>
              <div className="overview">
                {items.map((it, i) => (
                  <button key={it.id} type="button" className={`ov ${isComplete(BY_ID[it.id], it.answer) ? 'done' : ''}`} onClick={() => go(i)}>{i + 1}</button>
                ))}
              </div>
              <button type="button" className="btn btn-primary mt" onClick={askFinish}>Terminar simulacro</button>
            </>
          ) : (
            <>
              <button type="button" className="btn-mini exam-pos" onClick={() => setOverview(true)}>Pregunta {index + 1} de {items.length} · ver todas</button>
              <QuestionView q={q} order={item.order} answer={item.answer} onChange={setAnswer} />
            </>
          )}
        </div>
      </div>
      <div className="feedback-bar">
        <div className="feedback-inner exam-nav">
          {overview ? (
            <button type="button" className="btn btn-ghost btn-lg" onClick={() => setOverview(false)}>Volver a la pregunta</button>
          ) : (
            <>
              <button type="button" className="btn btn-ghost btn-lg" disabled={index === 0} onClick={() => go(index - 1)}>Anterior</button>
              <button type="button" className="btn btn-primary btn-lg" onClick={() => (last ? askFinish() : go(index + 1))}>{last ? 'Terminar' : 'Siguiente'}</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Results({ result }) {
  const [onlyWrong, setOnlyWrong] = useState(true);
  const pct = Math.round(result.score * 100);
  const passed = result.score >= PASS;
  const rows = result.rows.map((r, i) => ({ ...r, n: i + 1 })).filter((r) => !onlyWrong || !r.correct);
  return (
    <main className="page narrow results">
      <div className="finish-card">
        <div className={`finish-ring ${passed ? 'ok' : 'ko'}`}>{pct}%</div>
        <h1>{passed ? '¡Simulacro superado!' : pct >= 50 ? 'Casi lo tienes' : 'Toca seguir repasando'}</h1>
        <p><b>{result.correct}</b> de <b>{result.total}</b> · {EXAMS[result.kind].title}</p>
        <p className="small muted">Usamos el 70 % como referencia. El examen oficial da una nota escalada de 100 a 1.000 y se aprueba con 700.</p>
        <button type="button" className="btn btn-primary btn-lg" onClick={exit}>Volver a Simulacro</button>
      </div>

      <h2 className="mt">Por dominio</h2>
      {Object.entries(result.domains).map(([d, s]) => (
        <div key={d} className="domain-row">
          <span>{DOMAINS[d].name}</span>
          <span className="bar"><span className="bar-fill" style={{ width: `${(s.correct / s.total) * 100}%` }} /></span>
          <b>{s.correct}/{s.total}</b>
        </div>
      ))}

      <div className="section-head">
        <h2>Corrección</h2>
        <button type="button" className="btn-link" onClick={() => setOnlyWrong((v) => !v)}>{onlyWrong ? 'Ver todas' : 'Ver solo fallos'}</button>
      </div>
      {rows.length === 0 && <p className="muted">No has fallado ninguna. ¡Perfecto!</p>}
      {rows.map((r) => (
        <article key={r.id} className={`fix ${r.correct ? 'ok' : 'ko'}`}>
          <h3>{r.n}. {r.q.q}</h3>
          {!r.correct && <Answer label="Tu respuesta" cls="red" lines={r.answer.length ? answerText(r.q, r.answer) : ['Sin responder']} />}
          <Answer label="Correcta" cls="green" lines={answerText(r.q, correctAnswer(r.q))} />
          <p className="g-tip">{r.q.why}</p>
        </article>
      ))}
    </main>
  );
}

function Answer({ label, cls, lines }) {
  return (
    <div className="fix-answer">
      <span className={`small strong ${cls}`}>{label}</span>
      {lines.map((l) => <div key={l}>{l}</div>)}
    </div>
  );
}
