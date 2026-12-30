import { defineConfig } from 'vite';

// Rutas relativas: la web se publica en una subcarpeta (GitHub Pages).
export default defineConfig({
  base: './',
  build: {
    // Three.js ocupa casi todo y hace falta desde el principio: partirlo no ayuda.
    chunkSizeWarningLimit: 800,
    // Una página por edición; comparten el código.
    rolldownOptions: { input: ['index.html', 'halloween.html', 'anonuevo.html'] },
  },
});
