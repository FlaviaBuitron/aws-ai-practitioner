import { ProgressProvider } from './hooks/useProgress.jsx';
import { matchRoute, useHashPath } from './router.js';
import Header from './components/Header.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Home from './pages/Home.jsx';
import Review from './pages/Review.jsx';
import ReviewSession from './pages/ReviewSession.jsx';
import Exams from './pages/Exams.jsx';
import ExamSession from './pages/ExamSession.jsx';
import Cards from './pages/Cards.jsx';
import CardSession from './pages/CardSession.jsx';

// [ruta, página, ¿pantalla completa?]
const ROUTES = [
  ['/', Home],
  ['/repaso', Review],
  ['/repaso/:sessionId', ReviewSession, true],
  ['/simulacro', Exams],
  ['/simulacro/examen', ExamSession, true],
  ['/tarjetas', Cards],
  ['/tarjetas/:deckId', CardSession, true],
];

function Routes({ path }) {
  for (const [pattern, Page, fullscreen] of ROUTES) {
    const params = matchRoute(pattern, path);
    if (!params) continue;
    if (fullscreen) return <Page key={path} {...params} />;
    return (
      <>
        <Header path={path} />
        <main className="page">
          <Page key={path} {...params} />
        </main>
        <footer className="footer">Repaso personal de AWS Certified AI Practitioner (AIF-C01) · web no oficial · progreso guardado en este navegador</footer>
      </>
    );
  }
  return (
    <>
      <Header path={path} />
      <main className="page">
        <h1>Página no encontrada</h1>
        <a href="#/">Volver al inicio</a>
      </main>
    </>
  );
}

export default function App() {
  const path = useHashPath();
  return (
    <ProgressProvider>
      <ErrorBoundary resetKey={path}>
        <Routes path={path} />
      </ErrorBoundary>
    </ProgressProvider>
  );
}
