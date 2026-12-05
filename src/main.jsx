import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { StoreProvider } from './store.jsx';
import App from './App.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
);

// Hide the loading screen (index.html) once the app has drawn, after a short minimum so the animation reads.
const splash = document.getElementById('splash');
if (splash) {
  const wait = Math.max(0, 1400 - performance.now());
  setTimeout(() => {
    splash.classList.add('hide');
    setTimeout(() => splash.remove(), 600);
  }, wait);
}
