import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  // DEV_API_PROXY_TARGET is read here only. It is not exposed to the browser.
  const env = loadEnv(mode, process.cwd(), '');
  const apiTarget = env.DEV_API_PROXY_TARGET || 'http://localhost:4000';

  return {
    plugins: [react(), tailwindcss()],
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.js',
      coverage: {
        reporter: ['text', 'html'],
      },
    },
    server: {
      port: 5173,
      // Same-origin API in development: the browser talks to /api and Vite
      // forwards it to the Express server (see docs/Architecture section 11).
      proxy: {
        '/api': { target: apiTarget },
      },
    },
  };
});
