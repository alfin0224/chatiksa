import type { NormalizedInboundMessage } from './types';

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as UnknownRecord)
    : null;
}

/**
 * Normalize Meta WhatsApp Cloud API webhook payload into internal messages.
 * Scaffold covers the common text path; media/interactive expand in F1.
 */
export function normalizeWhatsAppWebhook(payload: unknown): NormalizedInboundMessage[] {
  const root = asRecord(payload);
  const entries = Array.isArray(root?.entry) ? root.entry : [];
  const out: NormalizedInboundMessage[] = [];

  for (const entry of entries) {
    const entryObj = asRecord(entry);
    const changes = Array.isArray(entryObj?.changes) ? entryObj.changes : [];

    for (const change of changes) {
      const changeObj = asRecord(change);
      const value = asRecord(changeObj?.value);
      const messages = Array.isArray(value?.messages) ? value.messages : [];
      const contacts = Array.isArray(value?.contacts) ? value.contacts : [];
      const contact = asRecord(contacts[0]);
      const profile = asRecord(contact?.profile);

      for (const message of messages) {
        const msg = asRecord(message);
        if (!msg?.id || !msg.from) continue;

        const textObj = asRecord(msg.text);
        const type = typeof msg.type === 'string' ? msg.type : 'system';
        const mappedType =
          type === 'text' ||
          type === 'image' ||
          type === 'audio' ||
          type === 'video' ||
          type === 'document' ||
          type === 'interactive'
            ? type
            : 'system';

        out.push({
          providerMessageId: String(msg.id),
          contactExternalId: String(msg.from),
          contactName: typeof profile?.name === 'string' ? profile.name : undefined,
          timestamp: msg.timestamp
            ? new Date(Number(msg.timestamp) * 1000).toISOString()
            : new Date().toISOString(),
          type: mappedType,
          text: typeof textObj?.body === 'string' ? textObj.body : undefined,
          raw: msg,
        });
      }
    }
  }

  return out;
}
