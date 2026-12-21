import { resolve } from 'node:path';

export interface Env {
  databaseUrl: string;
  port: number;
  pluginsDir: string;
}

export function getEnv(): Env {
  return {
    databaseUrl: readRequired('DATABASE_URL'),
    port: Number(process.env.PORT ?? 3000),
    pluginsDir: resolve(process.env.PLUGINS_DIR ?? '../../plugins'),
  };
}

function readRequired(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`The environment variable ${name} is missing. See .env.example`);
  return value;
}
