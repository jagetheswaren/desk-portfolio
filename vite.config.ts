import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        // Only split eagerly loaded core libs; let Rollup isolate Three.js / R3F / Rapier
        // cleanly inside the React.lazy chunks so y=0 never downloads or executes WebGL/WASM.
        manualChunks: {
          gsap: ['gsap', 'lenis'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});
