import crypto from 'crypto';

export interface WhatsAppMessagePayload {
  phone: string;
  message: string;
}

export interface WhatsAppSendResult {
  ok: true;
  provider: 'mock' | 'twilio' | 'whatsapp_business';
  messageId: string;
}

export interface WhatsAppProvider {
  send(payload: WhatsAppMessagePayload): Promise<WhatsAppSendResult>;
}

export class MockWhatsAppProvider implements WhatsAppProvider {
  async send({ phone, message }: WhatsAppMessagePayload): Promise<WhatsAppSendResult> {
    const messageId = `wa_mock_${crypto.randomBytes(6).toString('hex')}`;
    console.info(`[WhatsApp Mock] to=${phone} id=${messageId} | ${message}`);
    return {
      ok: true,
      provider: 'mock',
      messageId,
    };
  }
}

const defaultProvider: WhatsAppProvider = new MockWhatsAppProvider();

export async function sendWhatsAppMock(
  payload: WhatsAppMessagePayload,
  provider: WhatsAppProvider = defaultProvider
): Promise<WhatsAppSendResult> {
  return provider.send(payload);
}
