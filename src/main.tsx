import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { words } from './dictionary/dictionary';
import { drawPicture } from './pictures/draw';
import { drawReferenceSheet } from './pictures/reference-sheet';
import { App } from './ui/App';
import './index.css';

/** What scripts/make-refs.ts and the browser tests use, so they check the page you actually open. */
const visualDictionary = { words, drawPicture, drawReferenceSheet };
declare global {
  interface Window {
    visualDictionary: typeof visualDictionary;
  }
}
window.visualDictionary = visualDictionary;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
