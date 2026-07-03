import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { register as registerServiceWorker } from './serviceWorkerRegistration';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Register PWA service worker for offline support
registerServiceWorker({
  onSuccess: () => console.log('[PWA] Registered successfully'),
  onUpdate: () => console.log('[PWA] New version available'),
});
