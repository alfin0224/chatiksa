import { z } from 'zod';
import {
  ChannelType,
  ConversationStatus,
  DeliveryStatus,
  MembershipRole,
  MessageDirection,
  MessageType,
} from './enums';

export const uuidSchema = z.string().uuid();

export const tenantIdSchema = uuidSchema;
export const workspaceIdSchema = uuidSchema;

export const membershipRoleSchema = z.enum([
  MembershipRole.OWNER,
  MembershipRole.ADMIN,
  MembershipRole.AGENT,
  MembershipRole.VIEWER,
]);

export const conversationStatusSchema = z.enum([
  ConversationStatus.BOT,
  ConversationStatus.HUMAN,
  ConversationStatus.CLOSED,
]);

export const messageDirectionSchema = z.enum([
  MessageDirection.INBOUND,
  MessageDirection.OUTBOUND,
]);

export const messageTypeSchema = z.enum([
  MessageType.TEXT,
  MessageType.IMAGE,
  MessageType.AUDIO,
  MessageType.VIDEO,
  MessageType.DOCUMENT,
  MessageType.TEMPLATE,
  MessageType.INTERACTIVE,
  MessageType.SYSTEM,
]);

export const deliveryStatusSchema = z.enum([
  DeliveryStatus.QUEUED,
  DeliveryStatus.SENT,
  DeliveryStatus.DELIVERED,
  DeliveryStatus.READ,
  DeliveryStatus.FAILED,
]);

export const channelTypeSchema = z.enum([
  ChannelType.WHATSAPP,
  ChannelType.INSTAGRAM,
  ChannelType.MESSENGER,
  ChannelType.WEBCHAT,
  ChannelType.API,
]);

export const inboundMessageJobSchema = z.object({
  tenantId: tenantIdSchema,
  workspaceId: workspaceIdSchema,
  channelType: channelTypeSchema,
  channelAccountId: uuidSchema,
  providerMessageId: z.string().min(1),
  contactExternalId: z.string().min(1),
  occurredAt: z.string().datetime(),
  messageType: messageTypeSchema,
  text: z.string().optional(),
  payload: z.record(z.unknown()).default({}),
});
export type InboundMessageJob = z.infer<typeof inboundMessageJobSchema>;

export const outboundMessageJobSchema = z.object({
  tenantId: tenantIdSchema,
  workspaceId: workspaceIdSchema,
  conversationId: uuidSchema,
  messageId: uuidSchema,
  channelAccountId: uuidSchema,
  toExternalId: z.string().min(1),
  messageType: messageTypeSchema,
  text: z.string().optional(),
  payload: z.record(z.unknown()).default({}),
});
export type OutboundMessageJob = z.infer<typeof outboundMessageJobSchema>;

export const agentRunJobSchema = z.object({
  tenantId: tenantIdSchema,
  workspaceId: workspaceIdSchema,
  conversationId: uuidSchema,
  messageId: uuidSchema,
  agentId: uuidSchema.optional(),
});
export type AgentRunJob = z.infer<typeof agentRunJobSchema>;

export const healthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.string(),
  timestamp: z.string().datetime(),
});
export type HealthResponse = z.infer<typeof healthResponseSchema>;

export const registerRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  name: z.string().min(1).max(120),
  tenantName: z.string().min(2).max(120),
  workspaceName: z.string().min(2).max(120).optional(),
});
export type RegisterRequest = z.infer<typeof registerRequestSchema>;

export const loginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(128),
});
export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const selectWorkspaceRequestSchema = z.object({
  workspaceId: uuidSchema,
});
export type SelectWorkspaceRequest = z.infer<typeof selectWorkspaceRequestSchema>;

export const publicUserSchema = z.object({
  id: uuidSchema,
  email: z.string().email(),
  name: z.string(),
});
export type PublicUser = z.infer<typeof publicUserSchema>;

export const workspaceSummarySchema = z.object({
  id: uuidSchema,
  tenantId: uuidSchema,
  name: z.string(),
  slug: z.string(),
  role: membershipRoleSchema,
  tenantName: z.string(),
  tenantSlug: z.string(),
});
export type WorkspaceSummary = z.infer<typeof workspaceSummarySchema>;

export const authMeResponseSchema = z.object({
  user: publicUserSchema,
  workspace: workspaceSummarySchema.nullable(),
  workspaces: z.array(workspaceSummarySchema),
});
export type AuthMeResponse = z.infer<typeof authMeResponseSchema>;
