import { hydrateRoot } from 'react-dom/client';
import { App } from './App';

// HTML уже отрисован при сборке (scripts/build-landing.tsx) — здесь только «оживляем» его.
// Страховочный показ всех блоков (см. shell) нужен, только если скрипт не запустился.
(window as unknown as { __wbApp?: boolean }).__wbApp = true;
hydrateRoot(document.getElementById('root')!, <App />);
