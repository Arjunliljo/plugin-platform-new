import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// No CORS needed: the browser only talks to Vite, which passes /api on to the backend.
const proxy = { '/api': process.env.API_URL ?? 'http://localhost:3000' };

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, proxy },
  preview: { port: 5173, proxy },
});
