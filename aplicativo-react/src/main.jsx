// main.jsx es el PUNTO DE ENTRADA de la aplicación: lo primero que ejecuta Vite.
// Engancha React al <div id="root"> de index.html, carga los estilos y los contextos globales.

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'leaflet/dist/leaflet.css';
import './styles/styles.css';     // el CSS del prototipo
import './styles/extras.css';     // responsive, mensajes de error, barra móvil
import './styles/nuevos.css';     // estilos de las pantallas nuevas del SyRS v4.1

import App from './App.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { ConexionProvider } from './context/ConexionContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { DatosProvider } from './context/DatosContext.jsx';

// PWA (SYS-FR-080): el service worker deja la app disponible sin conexión
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* EL ORDEN IMPORTA (cada uno solo puede usar a los que lo envuelven):
        Toast → Conexión (usa avisos) → Auth (usa conexión y avisos) → Datos (usa sesión, conexión y avisos) */}
    <ToastProvider>
      <ConexionProvider>
        <AuthProvider>
          <DatosProvider>
            <App />
          </DatosProvider>
        </AuthProvider>
      </ConexionProvider>
    </ToastProvider>
  </StrictMode>,
);
