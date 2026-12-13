import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The dev proxy forwards /api calls to the Express server, so no CORS or URL config is needed locally.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy: { '/api': 'http://localhost:5000' } },
});
