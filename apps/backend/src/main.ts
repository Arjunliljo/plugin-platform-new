import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.ts';
import { getEnv } from './config/env.ts';
import { catchLateErrors } from './plugins/isolation/catch-late-errors.ts';

catchLateErrors();

try {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  const { port } = getEnv();
  await app.listen(port);
  new Logger('Startup').log(`Server is running on http://localhost:${port}`);
} catch (error) {
  // catchLateErrors keeps the process alive, so a server that can't start has to stop itself.
  new Logger('Startup').error(error);
  process.exit(1);
}
