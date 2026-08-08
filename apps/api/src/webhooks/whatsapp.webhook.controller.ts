import {
  Controller,
  ForbiddenException,
  Get,
  Headers,
  HttpCode,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import { WhatsappWebhookService } from './whatsapp.webhook.service';

@Controller('webhooks/whatsapp')
export class WhatsappWebhookController {
  constructor(private readonly whatsapp: WhatsappWebhookService) {}

  @Get()
  verify(
    @Query('hub.mode') mode?: string,
    @Query('hub.verify_token') verifyToken?: string,
    @Query('hub.challenge') challenge?: string,
  ) {
    const result = this.whatsapp.verifyChallenge({ mode, verifyToken, challenge });
    if (!result) {
      throw new ForbiddenException('Webhook verification failed');
    }
    return result;
  }

  @Post()
  @HttpCode(200)
  async ingest(
    @Req() req: Request,
    @Headers('x-hub-signature-256') signature?: string,
  ) {
    const rawBody = req.body as Buffer;
    await this.whatsapp.handleInbound(rawBody, signature);
    return { status: 'accepted' };
  }
}
