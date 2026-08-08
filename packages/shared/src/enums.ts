export const MembershipRole = {
  OWNER: 'owner',
  ADMIN: 'admin',
  AGENT: 'agent',
  VIEWER: 'viewer',
} as const;
export type MembershipRole = (typeof MembershipRole)[keyof typeof MembershipRole];

export const ConversationStatus = {
  BOT: 'bot',
  HUMAN: 'human',
  CLOSED: 'closed',
} as const;
export type ConversationStatus =
  (typeof ConversationStatus)[keyof typeof ConversationStatus];

export const MessageDirection = {
  INBOUND: 'inbound',
  OUTBOUND: 'outbound',
} as const;
export type MessageDirection = (typeof MessageDirection)[keyof typeof MessageDirection];

export const MessageType = {
  TEXT: 'text',
  IMAGE: 'image',
  AUDIO: 'audio',
  VIDEO: 'video',
  DOCUMENT: 'document',
  TEMPLATE: 'template',
  INTERACTIVE: 'interactive',
  SYSTEM: 'system',
} as const;
export type MessageType = (typeof MessageType)[keyof typeof MessageType];

export const DeliveryStatus = {
  QUEUED: 'queued',
  SENT: 'sent',
  DELIVERED: 'delivered',
  READ: 'read',
  FAILED: 'failed',
} as const;
export type DeliveryStatus = (typeof DeliveryStatus)[keyof typeof DeliveryStatus];

export const ChannelType = {
  WHATSAPP: 'whatsapp',
  INSTAGRAM: 'instagram',
  MESSENGER: 'messenger',
  WEBCHAT: 'webchat',
  API: 'api',
} as const;
export type ChannelType = (typeof ChannelType)[keyof typeof ChannelType];

export const QueueName = {
  INBOUND_MESSAGE: 'inbound-message',
  OUTBOUND_MESSAGE: 'outbound-message',
  AGENT_RUN: 'agent-run',
  KNOWLEDGE_INGEST: 'knowledge-ingest',
} as const;
export type QueueName = (typeof QueueName)[keyof typeof QueueName];
