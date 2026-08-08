import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Job, Worker } from 'bullmq';
import IORedis from 'ioredis';
import { runAgent } from '@chatiksa/agent';
import { QueueName, type AgentRunJob } from '@chatiksa/shared';

@Injectable()
export class AgentRunProcessor implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(AgentRunProcessor.name);
  private connection!: IORedis;
  private worker!: Worker<AgentRunJob>;

  onModuleInit() {
    this.connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
      maxRetriesPerRequest: null,
    });

    this.worker = new Worker<AgentRunJob>(
      QueueName.AGENT_RUN,
      async (job) => this.handle(job),
      { connection: this.connection, concurrency: 5 },
    );

    this.worker.on('failed', (job, err) => {
      this.logger.error(`Agent job ${job?.id} failed: ${err.message}`);
    });

    this.logger.log('Agent run worker ready');
  }

  private async handle(job: Job<AgentRunJob>) {
    const data = job.data;

    const result = await runAgent({
      tenantId: data.tenantId,
      workspaceId: data.workspaceId,
      conversationId: data.conversationId,
      messageId: data.messageId,
      userText: 'Halo Chatiksa',
      systemPrompt: 'You are Chatiksa, an enterprise AI agent for customer conversations.',
      locale: 'id-ID',
      allowedTools: [],
      knowledgeSnippets: [],
    });

    this.logger.log(
      `Agent decision=${result.decision.action} model=${result.modelName} (${result.latencyMs}ms)`,
    );
  }

  async onModuleDestroy() {
    await this.worker?.close();
    await this.connection?.quit();
  }
}
