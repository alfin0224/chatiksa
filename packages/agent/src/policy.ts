import type { AgentDecision, AgentToolDefinition } from './types';

export type PolicyContext = {
  allowedToolKeys: Set<string>;
  highRiskKeywords?: string[];
};

const DEFAULT_HIGH_RISK = ['refund', 'chargeback', 'lawsuit', 'suicide', 'bom'];

export function enforcePolicy(
  decision: AgentDecision,
  tools: AgentToolDefinition[],
  ctx: PolicyContext,
): AgentDecision {
  if (decision.action === 'tool_call') {
    const key = decision.toolKey;
    if (!key || !ctx.allowedToolKeys.has(key)) {
      return {
        action: 'escalate',
        escalateReason: `Tool '${key ?? 'unknown'}' is not allowed by policy`,
        riskLevel: 'high',
        confidence: decision.confidence,
      };
    }

    const exists = tools.some((t) => t.key === key);
    if (!exists) {
      return {
        action: 'escalate',
        escalateReason: `Tool '${key}' is not registered`,
        riskLevel: 'high',
        confidence: decision.confidence,
      };
    }
  }

  const text = `${decision.replyText ?? ''} ${decision.escalateReason ?? ''}`.toLowerCase();
  const keywords = ctx.highRiskKeywords ?? DEFAULT_HIGH_RISK;
  if (keywords.some((k) => text.includes(k.toLowerCase()))) {
    return {
      ...decision,
      action: 'escalate',
      escalateReason: decision.escalateReason ?? 'High-risk content detected by policy',
      riskLevel: 'high',
    };
  }

  return decision;
}
