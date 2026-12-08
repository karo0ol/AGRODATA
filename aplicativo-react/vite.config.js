
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/AGRODATA/',
  plugins: [react()],
  build: {
    rollupOptions: { output: { manualChunks: { xlsx: ['xlsx'], leaflet: ['leaflet'], react: ['react', 'react-dom', 'react-router-dom'] } } },
    chunkSizeWarningLimit: 700,
  },
  // Pruebas unitarias (SW-MNT-002): solo la lógica de negocio, que no depende del navegador
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
    coverage: {
      provider: 'v8',
      include: ['src/dominio/**', 'src/utils/**'],
      exclude: ['src/**/*.test.js'],
    },
  },
});
