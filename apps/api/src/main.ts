import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { json, raw } from 'express';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false });

  app.use('/webhooks/whatsapp', raw({ type: '*/*' }));
  app.use(json());
  app.use(cookieParser());

  app.enableCors({
    origin: process.env.APP_URL ?? 'http://localhost:3000',
    credentials: true,
  });

  const port = Number(process.env.API_PORT ?? 3001);
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`@chatiksa/api listening on http://localhost:${port}`);
}

void bootstrap();
