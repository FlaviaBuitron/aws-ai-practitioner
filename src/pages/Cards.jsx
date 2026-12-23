import { TOPICS } from '../content/index.js';
import { navigate } from '../router.js';
import TopicList from '../components/TopicList.jsx';

const total = TOPICS.reduce((n, t) => n + t.cards.length, 0);

export default function Cards() {
  return (
    <div className="narrow">
      <h1>Tarjetas</h1>
      <p className="muted lead">Toca la tarjeta para girarla y ver para qué sirve. Desliza a la derecha para pasar a la siguiente.</p>
      <div className="quick">
        <button type="button" className="btn btn-primary" onClick={() => navigate('/tarjetas/herramientas')}>Mezclar herramientas</button>
        <button type="button" className="btn btn-outline" onClick={() => navigate('/tarjetas/todas')}>Mezclar todas ({total})</button>
      </div>
      <TopicList href={(t) => `#/tarjetas/${t.id}`} aside={(t) => <span className="small muted">{t.cards.length}</span>} />
    </div>
  );
}
