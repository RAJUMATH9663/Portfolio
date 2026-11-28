import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// index.html already shows the intro's name; let the browser paint that first,
// then start React on the next frame so first paint never waits for the app.
const mount = () => createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
requestAnimationFrame(() => setTimeout(mount, 0));
