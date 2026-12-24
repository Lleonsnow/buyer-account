import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/golos-text';
import { App } from './App';
import './styles.css';

const FONT_TIMEOUT_MS = 800;

// Ждём шрифт до первого показа, иначе при его загрузке текст перекладывается и блоки прыгают.
const fontReady = document.fonts.load('1em "Golos Text Variable"', 'Яz₽').catch(() => undefined);
const timeout = new Promise((resolve) => setTimeout(resolve, FONT_TIMEOUT_MS));

void Promise.race([fontReady, timeout]).then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
