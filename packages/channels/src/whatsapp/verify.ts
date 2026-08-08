import { createHmac, timingSafeEqual } from 'node:crypto';

export function verifyWhatsAppSignature(
  rawBody: string | Buffer,
  signatureHeader: string | undefined,
  appSecret: string,
): boolean {
  if (!signatureHeader?.startsWith('sha256=')) {
    return false;
  }

  const expected = createHmac('sha256', appSecret).update(rawBody).digest('hex');
  const incoming = signatureHeader.slice('sha256='.length);

  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(incoming));
  } catch {
    return false;
  }
}

export function verifyWebhookChallenge(params: {
  mode?: string;
  verifyToken?: string;
  challenge?: string;
  expectedToken: string;
}): string | null {
  if (params.mode === 'subscribe' && params.verifyToken === params.expectedToken) {
    return params.challenge ?? null;
  }
  return null;
}
