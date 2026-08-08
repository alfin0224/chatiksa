import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Job, Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import {
  QueueName,
  type AgentRunJob,
  type InboundMessageJob,
} from '@chatiksa/shared';

@Injectable()
export class InboundMessageProcessor implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(InboundMessageProcessor.name);
  private connection!: IORedis;
  private worker!: Worker<InboundMessageJob>;
  private agentQueue!: Queue<AgentRunJob>;

  onModuleInit() {
    this.connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
      maxRetriesPerRequest: null,
    });

    this.agentQueue = new Queue<AgentRunJob>(QueueName.AGENT_RUN, {
      connection: this.connection,
    });

    this.worker = new Worker<InboundMessageJob>(
      QueueName.INBOUND_MESSAGE,
      async (job) => this.handle(job),
      { connection: this.connection, concurrency: 10 },
    );

    this.worker.on('failed', (job, err) => {
      this.logger.error(`Inbound job ${job?.id} failed: ${err.message}`);
    });

    this.logger.log('Inbound message worker ready');
  }

  private async handle(job: Job<InboundMessageJob>) {
    const data = job.data;
    this.logger.log(
      `Processing inbound ${data.providerMessageId} from ${data.contactExternalId}`,
    );

    // F1 will persist contact/conversation/message here.
    // Scaffold: immediately enqueue agent run with placeholder ids.
    await this.agentQueue.add(
      'agent-run',
      {
        tenantId: data.tenantId,
        workspaceId: data.workspaceId,
        conversationId: '00000000-0000-4000-8000-000000000010',
        messageId: '00000000-0000-4000-8000-000000000011',
      },
      {
        jobId: `agent:${data.tenantId}:${data.providerMessageId}`,
        removeOnComplete: 1000,
        removeOnFail: 5000,
      },
    );
  }

  async onModuleDestroy() {
    await this.worker?.close();
    await this.agentQueue?.close();
    await this.connection?.quit();
  }
}
