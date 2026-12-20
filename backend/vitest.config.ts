import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    setupFiles: ['test/helpers/silence-logs.ts'],
    // Node loads the plugins that a test writes (see write-plugin.ts), as on a real server.
    server: { deps: { external: [/\/plugins-\w+\//] } },
  },
});
