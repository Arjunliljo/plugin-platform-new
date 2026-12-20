import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

// Prisma does not read .env by itself. On AWS, DATABASE_URL comes from the environment.
if (existsSync('.env')) process.loadEnvFile('.env');

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // `prisma generate` also runs in CI, where no database exists.
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
