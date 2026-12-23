import { useProgress, questionStats } from '../hooks/useProgress.jsx';
import { TOOL_QUESTIONS } from '../content/index.js';
import { navigate } from '../router.js';
import TopicList from '../components/TopicList.jsx';

export default function Review() {
  const { progress, failedIds, reset } = useProgress();
  return (
    <div className="narrow">
      <h1>Repaso por temas</h1>
      <p className="muted lead">Respondes, ves la explicación y lo que falles vuelve a salir al final.</p>
      <div className="quick">
        <button type="button" className="btn btn-primary" onClick={() => navigate('/repaso/herramientas')}>
          Mezclar herramientas ({Math.min(15, TOOL_QUESTIONS.length)})
        </button>
        {failedIds.length > 0 && (
          <button type="button" className="btn btn-outline" onClick={() => navigate('/repaso/fallos')}>
            Mis fallos ({failedIds.length})
          </button>
        )}
      </div>
      <TopicList
        href={(t) => `#/repaso/${t.id}`}
        aside={(t) => {
          const st = questionStats(progress.answers, t.questions);
          return (
            <span className="unit-progress">
              <span className="bar small-bar">
                <span className="bar-fill" style={{ width: `${st.pct}%` }} />
              </span>
              <span className="small muted">{st.done}/{st.total}</span>
            </span>
          );
        }}
      />
      {Object.keys(progress.answers).length > 0 && (
        <button type="button" className="btn-link mt" onClick={() => window.confirm('¿Borrar todo tu progreso y tus notas?') && reset()}>
          Borrar mi progreso
        </button>
      )}
    </div>
  );
}
