import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.ts';
import { seedDemo } from './seed-demo.ts';

// Starts the app without HTTP.
const app = await NestFactory.createApplicationContext(AppModule);
await seedDemo(app);
await app.close();
