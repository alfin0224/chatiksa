import { ForbiddenException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChannelType, MessageType } from '@chatiksa/shared';
import {
  normalizeWhatsAppWebhook,
  verifyWebhookChallenge,
  verifyWhatsAppSignature,
} from '@chatiksa/channels';
import { QueueService } from '../queue/queue.service';

@Injectable()
export class WhatsappWebhookService {
  private readonly logger = new Logger(WhatsappWebhookService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly queue: QueueService,
  ) {}

  verifyChallenge(params: {
    mode?: string;
    verifyToken?: string;
    challenge?: string;
  }): string | null {
    return verifyWebhookChallenge({
      mode: params.mode,
      verifyToken: params.verifyToken,
      challenge: params.challenge,
      expectedToken: this.config.get<string>('WHATSAPP_VERIFY_TOKEN') ?? '',
    });
  }

  async handleInbound(rawBody: Buffer, signature?: string) {
    const appSecret = this.config.get<string>('WHATSAPP_APP_SECRET') ?? '';

    // In local scaffold, allow unsigned payloads when secret is empty
    if (appSecret && !verifyWhatsAppSignature(rawBody, signature, appSecret)) {
      throw new ForbiddenException('Invalid WhatsApp signature');
    }

    const payload = JSON.parse(rawBody.toString('utf8')) as unknown;
    const messages = normalizeWhatsAppWebhook(payload);

    // Scaffold defaults — replaced by channel account lookup in F1
    const tenantId =
      this.config.get<string>('DEV_TENANT_ID') ?? '00000000-0000-4000-8000-000000000001';
    const workspaceId =
      this.config.get<string>('DEV_WORKSPACE_ID') ?? '00000000-0000-4000-8000-000000000002';
    const channelAccountId =
      this.config.get<string>('DEV_CHANNEL_ACCOUNT_ID') ??
      '00000000-0000-4000-8000-000000000003';

    for (const message of messages) {
      await this.queue.enqueueInbound({
        tenantId,
        workspaceId,
        channelType: ChannelType.WHATSAPP,
        channelAccountId,
        providerMessageId: message.providerMessageId,
        contactExternalId: message.contactExternalId,
        occurredAt: message.timestamp,
        messageType: message.type as (typeof MessageType)[keyof typeof MessageType],
        text: message.text,
        payload: message.raw,
      });
      this.logger.log(`Queued inbound WhatsApp message ${message.providerMessageId}`);
    }
  }
}
