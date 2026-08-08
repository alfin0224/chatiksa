import { z } from 'zod';

export const agentDecisionSchema = z.object({
  action: z.enum(['reply', 'ask', 'tool_call', 'escalate', 'noop']),
  replyText: z.string().optional(),
  toolKey: z.string().optional(),
  toolArgs: z.record(z.unknown()).optional(),
  escalateReason: z.string().optional(),
  riskLevel: z.enum(['low', 'medium', 'high']).default('low'),
  confidence: z.number().min(0).max(1).optional(),
});
export type AgentDecision = z.infer<typeof agentDecisionSchema>;

export type AgentToolDefinition = {
  key: string;
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
};

export type AgentRunInput = {
  tenantId: string;
  workspaceId: string;
  conversationId: string;
  messageId: string;
  userText: string;
  systemPrompt: string;
  locale: string;
  allowedTools: AgentToolDefinition[];
  knowledgeSnippets: string[];
};

export type AgentRunResult = {
  decision: AgentDecision;
  modelProvider: string;
  modelName: string;
  latencyMs: number;
};
