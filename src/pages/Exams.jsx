import { useProgress } from '../hooks/useProgress.jsx';
import { EXAMS, PASS, createExam } from '../utils/exam.js';
import { navigate } from '../router.js';

export default function Exams() {
  const { progress, setExam } = useProgress();
  const active = progress.exam;
  const start = (kind) => {
    if (active && !window.confirm('Tienes un simulacro a medias. ¿Descartarlo y empezar otro?')) return;
    setExam(createExam(kind));
    navigate('/simulacro/examen');
  };
  return (
    <div className="narrow">
      <h1>Simulacro</h1>
      <p className="muted lead">Todos los temas juntos. No verás las respuestas hasta el final, como en el examen.</p>
      {active && (
        <div className="review-hero">
          <div>
            <div className="eyebrow">A medias</div>
            <b>{EXAMS[active.kind].title}</b>
          </div>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/simulacro/examen')}>Continuar</button>
        </div>
      )}
      <div className="exam-list">
        {Object.entries(EXAMS).map(([kind, e]) => (
          <div key={kind} className="exam-card">
            <div>
              <h3>{e.title}</h3>
              <p className="muted">{e.sub}</p>
              <span className="pill">{e.count} preguntas</span> <span className="pill">{e.minutes} min</span>
            </div>
            <button type="button" className="btn btn-outline" onClick={() => start(kind)}>Empezar</button>
          </div>
        ))}
      </div>
      <p className="small muted">El set de práctica de AWS tiene 20 preguntas; el examen oficial, 65. En los de 20, el tiempo mantiene el ritmo oficial.</p>
      {progress.exams.length > 0 && (
        <>
          <h2 className="mt">Tus notas</h2>
          <table className="units-table">
            <tbody>
              {progress.exams.map((e) => (
                <tr key={e.at}>
                  <td>{new Date(e.at).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}</td>
                  <td>{EXAMS[e.kind].title}</td>
                  <td className={`strong ${e.correct / e.total >= PASS ? 'green' : 'amber'}`}>{e.correct}/{e.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
