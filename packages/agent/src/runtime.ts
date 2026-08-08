import { agentDecisionSchema, type AgentRunInput, type AgentRunResult } from './types';
import { enforcePolicy } from './policy';

/**
 * Scaffold runtime — deterministic stub until F3 wires real LLM providers.
 * Keeps the control-plane contract stable for API/worker integration.
 */
export async function runAgent(input: AgentRunInput): Promise<AgentRunResult> {
  const started = Date.now();
  const allowedToolKeys = new Set(input.allowedTools.map((t) => t.key));

  const lower = input.userText.toLowerCase();
  let raw =
    lower.includes('agent') || lower.includes('manusia') || lower.includes('cs')
      ? {
          action: 'escalate' as const,
          escalateReason: 'Customer requested a human agent',
          riskLevel: 'medium' as const,
          confidence: 0.9,
        }
      : {
          action: 'reply' as const,
          replyText:
            input.knowledgeSnippets[0] ??
            'Terima kasih telah menghubungi Chatiksa. Tim kami akan segera membantu.',
          riskLevel: 'low' as const,
          confidence: 0.55,
        };

  const decision = enforcePolicy(agentDecisionSchema.parse(raw), input.allowedTools, {
    allowedToolKeys,
  });

  return {
    decision,
    modelProvider: 'stub',
    modelName: 'chatiksa-stub-v0',
    latencyMs: Date.now() - started,
  };
}
