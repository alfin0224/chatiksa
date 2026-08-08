import { z } from 'zod';

export const whatsappWebhookChallengeSchema = z.object({
  'hub.mode': z.string().optional(),
  'hub.verify_token': z.string().optional(),
  'hub.challenge': z.string().optional(),
});

export const normalizedInboundMessageSchema = z.object({
  providerMessageId: z.string(),
  contactExternalId: z.string(),
  contactName: z.string().optional(),
  timestamp: z.string(),
  type: z.enum([
    'text',
    'image',
    'audio',
    'video',
    'document',
    'template',
    'interactive',
    'system',
  ]),
  text: z.string().optional(),
  raw: z.record(z.unknown()),
});
export type NormalizedInboundMessage = z.infer<typeof normalizedInboundMessageSchema>;

export type SendTextParams = {
  accessToken: string;
  phoneNumberId: string;
  to: string;
  text: string;
};
