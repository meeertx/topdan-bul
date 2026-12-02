import crypto from 'crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { dispatchNewRfqNotifications } from '@/lib/resend';

const webhookPayloadSchema = z.object({
  requestId: z.string().uuid('Geçerli bir talep ID (UUID) gereklidir.'),
});

function verifyWebhookSecret(providedSecret: string | null): boolean {
  const expectedSecret = process.env.RFQ_WEBHOOK_SECRET;
  if (!expectedSecret) {
    return process.env.NODE_ENV !== 'production';
  }
  if (!providedSecret) return false;

  const expectedBuffer = Buffer.from(expectedSecret);
  const providedBuffer = Buffer.from(providedSecret);
  if (expectedBuffer.length !== providedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, providedBuffer);
}

export async function POST(request: NextRequest) {
  try {
    const secretHeader = request.headers.get('x-webhook-secret');
    if (!verifyWebhookSecret(secretHeader)) {
      return NextResponse.json(
        { success: false, message: 'Yetkisiz webhook isteği.' },
        { status: 401 }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: 'Geçersiz JSON gövdesi.' },
        { status: 400 }
      );
    }

    const parsed = webhookPayloadSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Geçersiz istek gövdesi.',
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = await dispatchNewRfqNotifications(parsed.data.requestId);

    return NextResponse.json(
      {
        success: result.success,
        message: result.message,
        sentCount: result.sentCount,
        failedCount: result.failedCount,
      },
      { status: result.status }
    );
  } catch (err) {
    console.error('[Webhook rfq-created] Hata:', err);
    return NextResponse.json(
      {
        success: false,
        message: 'Bildirim gönderimi sırasında sunucu hatası oluştu.',
      },
      { status: 500 }
    );
  }
}
