export interface Env {
  databaseUrl: string;
  port: number;
}

export function getEnv(): Env {
  return {
    databaseUrl: readRequired('DATABASE_URL'),
    port: Number(process.env.PORT ?? 3000),
  };
}

function readRequired(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`The environment variable ${name} is missing. See .env.example`);
  return value;
}
