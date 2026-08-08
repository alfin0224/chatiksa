import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { WorkerModule } from './worker.module';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(WorkerModule, {
    logger: ['log', 'error', 'warn'],
  });

  // Keep process alive; BullMQ workers run inside providers
  app.enableShutdownHooks();
  // eslint-disable-next-line no-console
  console.log('@chatiksa/worker started');
}

void bootstrap();
