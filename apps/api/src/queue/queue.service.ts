import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import { QueueName, type InboundMessageJob } from '@chatiksa/shared';

@Injectable()
export class QueueService implements OnModuleDestroy {
  private readonly connection: IORedis;
  private readonly inboundQueue: Queue<InboundMessageJob>;

  constructor() {
    this.connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
      maxRetriesPerRequest: null,
    });

    this.inboundQueue = new Queue<InboundMessageJob>(QueueName.INBOUND_MESSAGE, {
      connection: this.connection,
      defaultJobOptions: {
        removeOnComplete: 1000,
        removeOnFail: 5000,
        attempts: 5,
        backoff: { type: 'exponential', delay: 1000 },
      },
    });
  }

  async enqueueInbound(job: InboundMessageJob) {
    await this.inboundQueue.add('inbound', job, {
      jobId: `${job.tenantId}:${job.providerMessageId}`,
    });
  }

  async onModuleDestroy() {
    await this.inboundQueue.close();
    await this.connection.quit();
  }
}
