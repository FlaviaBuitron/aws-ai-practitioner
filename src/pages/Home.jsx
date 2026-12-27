import { useProgress, questionStats } from '../hooks/useProgress.jsx';
import { QUESTIONS, TOOL_QUESTIONS, TOPICS } from '../content/index.js';
import { EXAMS } from '../utils/exam.js';
import { navigate } from '../router.js';
import BackupSection from '../components/BackupSection.jsx';
import OfflineStatus from '../components/OfflineStatus.jsx';
import { ArrowRight } from '../components/Icons.jsx';

const cardCount = TOPICS.reduce((n, t) => n + t.cards.length, 0);
const MODES = [
  ['/repaso', '?', 'Repaso por temas', 'Preguntas sueltas con la explicación al momento'],
  ['/simulacro', '20', 'Simulacro', 'Todos los temas juntos, con tiempo y nota'],
  ['/tarjetas', '↻', 'Tarjetas', `${cardCount} conceptos: toca para girar, desliza para pasar`],
];

export default function Home() {
  const { progress, failedIds } = useProgress();
  const all = questionStats(progress.answers, QUESTIONS);
  const tools = questionStats(progress.answers, TOOL_QUESTIONS);
  const seen = QUESTIONS.filter((q) => q.id in progress.answers).length;
  const best = progress.exams.length ? Math.round(Math.max(...progress.exams.map((e) => e.correct / e.total)) * 100) : null;
  const active = progress.exam;

  return (
    <div className="home">
      <section className="home-main">
        <div className="hello">
          <h1 className="purple">¡A por el AI Practitioner!</h1>
          <p className="muted">AWS Certified AI Practitioner · <b>AIF-C01</b></p>
          <OfflineStatus />
        </div>

        {active ? (
          <div className="continue-card">
            <div className="continue-info">
              <div className="eyebrow">Simulacro a medias</div>
              <h2>{EXAMS[active.kind].title}</h2>
              <p className="muted">El tiempo sigue corriendo.</p>
            </div>
            <button type="button" className="btn btn-primary btn-xl" onClick={() => navigate('/simulacro/examen')}>
              Continuar <ArrowRight />
            </button>
          </div>
        ) : (
          <div className="continue-card">
            <div className="continue-info">
              <div className="eyebrow">Lo que más te cuesta</div>
              <h2>¿Qué herramienta uso?</h2>
              <p className="muted">15 preguntas al azar sobre servicios de AWS</p>
              <div className="bar">
                <div className="bar-fill" style={{ width: `${tools.pct}%` }} />
              </div>
              <div className="small muted">{tools.done} de {tools.total} preguntas dominadas</div>
            </div>
            <button type="button" className="btn btn-primary btn-xl" onClick={() => navigate('/repaso/herramientas')}>
              Practicar <ArrowRight />
            </button>
          </div>
        )}

        <div className="section-head">
          <h2>Elige cómo estudiar</h2>
        </div>
        <div className="side-links">
          {MODES.map(([to, icon, title, sub]) => (
            <a key={to} href={`#${to}`} className="side-link">
              <span className="side-link-icon" aria-hidden="true">{icon}</span>
              <span>
                <b>{title}</b>
                <span className="muted small">{sub}</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      <aside className="home-side">
        <div className="side-card">
          <h3>Tu progreso</h3>
          <div className="level-line">
            <div className="bar">
              <div className="bar-fill" style={{ width: `${all.pct}%` }} />
            </div>
            <b>{all.pct}%</b>
          </div>
          <dl className="stats-grid">
            <div><dt>Preguntas vistas</dt><dd>{seen}/{all.total}</dd></div>
            <div><dt>Dominadas</dt><dd>{all.done}</dd></div>
            <div><dt>Simulacros</dt><dd>{progress.exams.length}</dd></div>
            <div><dt>Mejor nota</dt><dd>{best === null ? '–' : `${best}%`}</dd></div>
          </dl>
          {failedIds.length > 0 && (
            <button type="button" className="btn btn-outline" onClick={() => navigate('/repaso/fallos')}>
              Repasar mis fallos ({failedIds.length})
            </button>
          )}
        </div>

        <BackupSection />

        <div className="side-card">
          <h3>Cómo es el examen oficial</h3>
          <ul className="goals facts">
            <li><b>65 preguntas</b> en 90 minutos; 50 puntúan.</li>
            <li>Opción única (4 opciones) o múltiple (5 o más).</li>
            <li>Apruebas con <b>700 de 1.000</b>.</li>
            <li>Fallar no resta: no dejes ninguna en blanco.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
