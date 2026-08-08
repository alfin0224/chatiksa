import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { InboundMessageProcessor } from './processors/inbound-message.processor';
import { AgentRunProcessor } from './processors/agent-run.processor';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
    }),
  ],
  providers: [InboundMessageProcessor, AgentRunProcessor],
})
export class WorkerModule {}
