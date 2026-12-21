import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

// No CORS needed: the browser only talks to Vite, which passes /api on. CloudFront does the same on AWS.
const proxy = { '/api': process.env.API_URL ?? 'http://localhost:3000' };

// plugins/ is outside of apps/frontend/, so Vite doesn't notice new folders there by itself.
const watchNewPlugins: Plugin = {
  name: 'watch-new-plugins',
  configureServer(server) {
    server.watcher.add(resolve(import.meta.dirname, '../../plugins'));
  },
};

export default defineConfig({
  plugins: [react(), watchNewPlugins],
  server: { port: 5173, proxy },
  preview: { port: 5173, proxy },
});
