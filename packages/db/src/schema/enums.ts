import { pgEnum } from 'drizzle-orm/pg-core';

export const membershipRoleEnum = pgEnum('membership_role', [
  'owner',
  'admin',
  'agent',
  'viewer',
]);

export const conversationStatusEnum = pgEnum('conversation_status', [
  'bot',
  'human',
  'closed',
]);

export const messageDirectionEnum = pgEnum('message_direction', ['inbound', 'outbound']);

export const messageTypeEnum = pgEnum('message_type', [
  'text',
  'image',
  'audio',
  'video',
  'document',
  'template',
  'interactive',
  'system',
]);

export const deliveryStatusEnum = pgEnum('delivery_status', [
  'queued',
  'sent',
  'delivered',
  'read',
  'failed',
]);

export const channelTypeEnum = pgEnum('channel_type', [
  'whatsapp',
  'instagram',
  'messenger',
  'webchat',
  'api',
]);
