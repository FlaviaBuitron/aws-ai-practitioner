import { useCallback, useEffect, useRef, useState } from 'react';
import { GROUPS, TOPICS } from '../content/index.js';
import { shuffle } from '../utils/quiz.js';
import { navigate } from '../router.js';
import Finish from '../components/Finish.jsx';
import { CloseIcon } from '../components/Icons.jsx';

const SWIPE = 70; // px para pasar de tarjeta
const TAP = 8; // px por debajo de los cuales es un toque

function getDeck(id) {
  if (id === 'todas') return shuffle(TOPICS.flatMap((t) => t.cards));
  if (id === 'herramientas') return shuffle(GROUPS[0].topics.flatMap((t) => t.cards));
  return TOPICS.find((t) => t.id === id)?.cards || [];
}

export default function CardSession({ deckId }) {
  const [deck, setDeck] = useState(() => getDeck(deckId));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [dx, setDx] = useState(0);
  const [phase, setPhase] = useState('idle'); // idle | drag | leaving
  const startX = useRef(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  /** dir 1 = siguiente (sale por la derecha), -1 = anterior (sale por la izquierda) */
  const move = useCallback(
    (dir) => {
      if (phase === 'leaving') return;
      if (dir < 0 && index === 0) {
        setPhase('idle');
        setDx(0);
        return;
      }
      setPhase('leaving');
      setDx(dir * window.innerWidth);
      timer.current = setTimeout(() => {
        setIndex((i) => i + dir);
        setFlipped(false);
        setDx(0);
        setPhase('idle');
      }, 200);
    },
    [phase, index]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') move(1);
      else if (e.key === 'ArrowLeft') move(-1);
      else if (e.key === ' ') {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  const exit = () => navigate('/tarjetas');
  const card = deck[index];

  if (!card) {
    return (
      <Finish value={deck.length} title={deck.length ? '¡Mazo terminado!' : 'Este mazo no existe'}>
        {deck.length > 0 && <p className="muted">Has repasado {deck.length} tarjetas.</p>}
        <div className="feedback-actions">
          {deck.length > 0 && (
            <button type="button" className="btn btn-outline btn-lg" onClick={() => { setDeck(shuffle(deck)); setIndex(0); }}>Repetir</button>
          )}
          <button type="button" className="btn btn-primary btn-lg" onClick={exit}>Continuar</button>
        </div>
      </Finish>
    );
  }

  const down = (e) => {
    if (phase === 'leaving') return;
    startX.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
    setPhase('drag');
  };
  const drag = (e) => {
    if (startX.current !== null) setDx(e.clientX - startX.current);
  };
  const up = (e) => {
    if (startX.current === null) return;
    const d = e.clientX - startX.current;
    startX.current = null;
    if (Math.abs(d) >= SWIPE) return move(d > 0 ? 1 : -1);
    setPhase('idle');
    setDx(0);
    if (Math.abs(d) < TAP) setFlipped((f) => !f);
  };
  const cancel = () => {
    startX.current = null;
    setPhase('idle');
    setDx(0);
  };

  return (
    <div className="player cards">
      <div className="player-top">
        <button type="button" className="icon-btn" onClick={exit} aria-label="Salir"><CloseIcon size={24} /></button>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${Math.max((index / deck.length) * 100, 2)}%` }} />
        </div>
        <span className="player-count">{index + 1}/{deck.length}</span>
      </div>

      <div className="card-stage">
        <div
          key={index}
          className={`flash is-${phase}`}
          style={{ transform: `translateX(${dx}px) rotate(${Math.max(-12, Math.min(12, dx / 25))}deg)` }}
          onPointerDown={down}
          onPointerMove={drag}
          onPointerUp={up}
          onPointerCancel={cancel}
          role="button"
          tabIndex={0}
          aria-label={flipped ? `${card.back} ${card.tip}` : `${card.front}. Toca para girar`}
          onKeyDown={(e) => e.key === 'Enter' && setFlipped((f) => !f)}
        >
          <div className={`flash-inner ${flipped ? 'is-flipped' : ''}`}>
            <div className="flash-face">
              <span className="teach-tag">{card.topic}</span>
              <div className="flash-front">{card.front}</div>
              <span className="small muted">Toca para girar</span>
            </div>
            <div className="flash-face flash-back">
              <span className="teach-tag">{card.front}</span>
              <div className="flash-text">{card.back}</div>
              {card.tip ? <div className="g-tip">{card.tip}</div> : <span />}
            </div>
          </div>
        </div>
      </div>

      <div className="card-nav">
        <button type="button" className="btn btn-ghost" disabled={index === 0} onClick={() => move(-1)}>Anterior</button>
        <span className="small muted">Desliza a la derecha →</span>
        <button type="button" className="btn btn-primary" onClick={() => move(1)}>Siguiente</button>
      </div>
    </div>
  );
}
