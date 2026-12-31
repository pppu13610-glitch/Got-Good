import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

registerSW({immediate: true});

const isEditableTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable;
};

document.addEventListener(
  'contextmenu',
  (e) => {
    if (!isEditableTarget(e.target)) {
      e.preventDefault();
    }
  },
  {capture: true},
);

document.addEventListener(
  'selectstart',
  (e) => {
    if (!isEditableTarget(e.target)) {
      e.preventDefault();
    }
  },
  {capture: true},
);

document.addEventListener(
  'copy',
  (e) => {
    if (!isEditableTarget(e.target)) {
      e.preventDefault();
    }
  },
  {capture: true},
);

createRoot(document.getElementById('root')!).render(<App />);
