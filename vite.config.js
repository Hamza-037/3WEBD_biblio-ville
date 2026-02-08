import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Configuration Vite avec support des tests via Vitest
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    css: true,
  },
});
