import { createRoot } from 'react-dom/client';
import '@fontsource/nunito-sans/latin-400.css';
import '@fontsource/nunito-sans/latin-600.css';
import '@fontsource/nunito-sans/latin-700.css';
import '@fontsource/nunito-sans/latin-800.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/exercise.css';
import './styles/app.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);

// Copia para usar la web sin conexión; solo existe en la versión compilada.
if (import.meta.env.PROD) {
  navigator.serviceWorker?.register('./sw.js').catch(() => {});
  navigator.storage?.persist?.().catch(() => {}); // pide al navegador que no borre el progreso
}
