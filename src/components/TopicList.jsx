import { GROUPS } from '../content/index.js';

/** Lista de temas agrupados. `href` da el destino y `aside` lo que se ve a la derecha. */
export default function TopicList({ href, aside }) {
  return GROUPS.map((g) => (
    <section key={g.id}>
      <div className="section-head">
        <h2>{g.title}</h2>
      </div>
      <ul className="unit-list">
        {g.topics.map((t) => (
          <li key={t.id}>
            <a href={href(t)} className="unit-row">
              <span className="unit-icon" aria-hidden="true">{t.icon}</span>
              <span className="unit-text">
                <span className="unit-title">{t.title}</span>
                <span className="unit-sub">{t.sub}</span>
              </span>
              {aside(t)}
            </a>
          </li>
        ))}
      </ul>
    </section>
  ));
}
