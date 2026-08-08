import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health/health.controller';
import { HealthService } from './health/health.service';
import { QueueModule } from './queue/queue.module';
import { WhatsappWebhookController } from './webhooks/whatsapp.webhook.controller';
import { WhatsappWebhookService } from './webhooks/whatsapp.webhook.service';
import { WorkspacesController } from './workspaces/workspaces.controller';
import { RlsController } from './rls/rls.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
    DatabaseModule,
    QueueModule,
    AuthModule,
  ],
  controllers: [
    HealthController,
    WhatsappWebhookController,
    WorkspacesController,
    RlsController,
  ],
  providers: [HealthService, WhatsappWebhookService],
})
export class AppModule {}
