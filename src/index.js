import React from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import App from './App';
import { initWebVitalsTracking } from './utils/analytics';
import "./styles/global.scss";

initWebVitalsTracking();

const container = document.getElementById("root");

createRoot(container).render(
  <React.StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </React.StrictMode>
);