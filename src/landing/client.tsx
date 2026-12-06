import { hydrateRoot } from 'react-dom/client';
import { App } from './App';

// HTML уже отрисован при сборке (scripts/build-landing.tsx) — здесь только «оживляем» его.
hydrateRoot(document.getElementById('root')!, <App />);
