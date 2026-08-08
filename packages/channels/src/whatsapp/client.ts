import type { SendTextParams } from './types';

const GRAPH_API_BASE = 'https://graph.facebook.com/v21.0';

export async function sendWhatsAppText(params: SendTextParams): Promise<{ messageId: string }> {
  const url = `${GRAPH_API_BASE}/${params.phoneNumberId}/messages`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${params.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: params.to,
      type: 'text',
      text: { body: params.text },
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`WhatsApp send failed (${response.status}): ${body}`);
  }

  const json = (await response.json()) as {
    messages?: Array<{ id?: string }>;
  };

  const messageId = json.messages?.[0]?.id;
  if (!messageId) {
    throw new Error('WhatsApp send succeeded but message id missing');
  }

  return { messageId };
}
