import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.ts';

const app = await NestFactory.create(AppModule);
app.setGlobalPrefix('api');

await app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
});
