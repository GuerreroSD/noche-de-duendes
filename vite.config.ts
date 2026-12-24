import { defineConfig } from 'vite';

// Rutas relativas: la web se publica en una subcarpeta (GitHub Pages).
export default defineConfig({
  base: './',
  // Three.js ocupa casi todo y hace falta desde el principio: partirlo no ayuda.
  build: { chunkSizeWarningLimit: 800 },
});
