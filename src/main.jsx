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
