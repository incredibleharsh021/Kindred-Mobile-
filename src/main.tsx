import React from 'react'
import ReactDOM from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import App from "./app/App"
import './styles/index.css'

// Register PWA service worker for standalone install & offline shell caching.
registerSW({ immediate: true });

// Overlay scroll indicator: visible only while scrolling, takes no layout space.
const thumb = document.createElement('div');
thumb.className = 'kindred-scroll-thumb';
thumb.setAttribute('aria-hidden', 'true');
document.body.appendChild(thumb);
let hideTimer: number | undefined;
document.addEventListener(
  'scroll',
  (e) => {
    const t = e.target;
    const el = t instanceof Element ? t : document.scrollingElement;
    if (!el || el.scrollHeight <= el.clientHeight + 1) return;
    const isRoot = el === document.documentElement || el === document.body || el === document.scrollingElement;
    const r = isRoot
      ? { top: 0, right: window.innerWidth, height: window.innerHeight }
      : el.getBoundingClientRect();
    const h = Math.max(28, r.height * (el.clientHeight / el.scrollHeight));
    const progress = el.scrollTop / (el.scrollHeight - el.clientHeight);
    thumb.style.height = `${h}px`;
    thumb.style.top = `${r.top + progress * (r.height - h)}px`;
    thumb.style.left = `${r.right - 8}px`;
    thumb.style.opacity = '1';
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => { thumb.style.opacity = '0'; }, 700);
  },
  true,
);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
