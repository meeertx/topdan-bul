import { Resend } from 'resend';
import { WelcomeEmail } from '@/emails/WelcomeEmail';
import { NewRfqNotificationEmail } from '@/emails/NewRfqNotificationEmail';
import { NewOfferReceivedEmail } from '@/emails/NewOfferReceivedEmail';
import { OfferAcceptedEmail } from '@/emails/OfferAcceptedEmail';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { getAppUrl } from '@/lib/utils';
import type { RequestType, UserRole } from '@/types/database';

let cachedResend: Resend | null = null;

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!cachedResend) {
    cachedResend = new Resend(apiKey);
  }
  return cachedResend;
}

function getFromAddress(): string {
  return process.env.RESEND_FROM_EMAIL ?? 'TopdanBul <bildirim@topdanbul.com>';
}

export async function sendWelcomeEmail(params: {
  to: string;
  fullName: string;
  role: UserRole;
}): Promise<{ sent: boolean; error?: string }> {
  const resend = getResendClient();
  if (!resend) {
    console.warn('[Resend] RESEND_API_KEY tanımlı değil; hoş geldin e-postası atlandı.');
    return { sent: false };
  }

  try {
    const { error } = await resend.emails.send({
      from: getFromAddress(),
      to: params.to,
      subject: 'TopdanBul’a Hoş Geldiniz — Üreticiyi Bul, Doğrudan Bağlan',
      react: WelcomeEmail({
        fullName: params.fullName,
        role: params.role,
        appUrl: getAppUrl(),
      }),
    });

    if (error) {
      console.error('[Resend] WelcomeEmail hatası:', error);
      return { sent: false, error: error.message };
    }

    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Bilinmeyen e-posta hatası';
    console.error('[Resend] WelcomeEmail istisnası:', message);
    return { sent: false, error: message };
  }
}

export interface RfqNotificationRecipient {
  email: string;
  supplierName: string;
  companyName: string;
}

export async function sendNewRfqNotificationBatch(params: {
  recipients: RfqNotificationRecipient[];
  requestId: string;
  title: string;
  requestType: RequestType;
  mainCategory: string;
  quantity: number;
  targetUnitPrice: number | null;
  deadlineText: string | null;
  fabricSpecs: string | null;
}): Promise<{ sentCount: number; failedCount: number }> {
  const resend = getResendClient();
  if (!resend || params.recipients.length === 0) {
    return { sentCount: 0, failedCount: 0 };
  }

  const appUrl = getAppUrl();
  const from = getFromAddress();
  const chunkSize = 100;
  let sentCount = 0;
  let failedCount = 0;

  for (let i = 0; i < params.recipients.length; i += chunkSize) {
    const batch = params.recipients.slice(i, i + chunkSize);
    try {
      const { error } = await resend.batch.send(
        batch.map((recipient) => ({
          from,
          to: recipient.email,
          subject: `Yeni Üretim Talebi: ${params.title}`,
          react: NewRfqNotificationEmail({
            supplierName: recipient.supplierName,
            companyName: recipient.companyName,
            requestId: params.requestId,
            title: params.title,
            requestType: params.requestType,
            mainCategory: params.mainCategory,
            quantity: params.quantity,
            targetUnitPrice: params.targetUnitPrice,
            deadlineText: params.deadlineText,
            fabricSpecs: params.fabricSpecs,
            appUrl,
          }),
        }))
      );

      if (error) {
        console.error('[Resend] Batch RFQ gönderim hatası:', error);
        failedCount += batch.length;
      } else {
        sentCount += batch.length;
      }
    } catch (err) {
      console.error('[Resend] Batch RFQ istisnası:', err);
      failedCount += batch.length;
    }
  }

  return { sentCount, failedCount };
}

export async function sendNewOfferReceivedEmail(params: {
  to: string;
  buyerName: string;
  requestTitle: string;
  companyName: string;
  companyDistrict: string;
  companyVerified: boolean;
  companyWhatsapp: string;
  estimatedUnitPrice: number;
  estimatedDays: number;
  message: string;
}): Promise<{ sent: boolean; error?: string }> {
  const resend = getResendClient();
  if (!resend) {
    console.warn('[Resend] RESEND_API_KEY tanımlı değil; yeni teklif e-postası atlandı.');
    return { sent: false };
  }

  try {
    const { error } = await resend.emails.send({
      from: getFromAddress(),
      to: params.to,
      subject: `Yeni Teklif Geldi: ${params.companyName} — ${params.requestTitle}`,
      react: NewOfferReceivedEmail({
        buyerName: params.buyerName,
        requestTitle: params.requestTitle,
        companyName: params.companyName,
        companyDistrict: params.companyDistrict,
        companyVerified: params.companyVerified,
        companyWhatsapp: params.companyWhatsapp,
        estimatedUnitPrice: params.estimatedUnitPrice,
        estimatedDays: params.estimatedDays,
        message: params.message,
        appUrl: getAppUrl(),
      }),
    });

    if (error) {
      console.error('[Resend] NewOfferReceivedEmail hatası:', error);
      return { sent: false, error: error.message };
    }

    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Bilinmeyen e-posta hatası';
    console.error('[Resend] NewOfferReceivedEmail istisnası:', message);
    return { sent: false, error: message };
  }
}

export async function sendOfferAcceptedEmail(params: {
  to: string;
  supplierName: string;
  companyName: string;
  requestTitle: string;
  quantity: number;
  buyerName: string;
  buyerCompanyName: string | null;
  buyerPhone: string | null;
  estimatedUnitPrice: number;
  estimatedDays: number;
}): Promise<{ sent: boolean; error?: string }> {
  const resend = getResendClient();
  if (!resend) {
    console.warn('[Resend] RESEND_API_KEY tanımlı değil; teklif kabul e-postası atlandı.');
    return { sent: false };
  }

  try {
    const { error } = await resend.emails.send({
      from: getFromAddress(),
      to: params.to,
      subject: `Teklifiniz Kabul Edildi: ${params.requestTitle}`,
      react: OfferAcceptedEmail({
        supplierName: params.supplierName,
        companyName: params.companyName,
        requestTitle: params.requestTitle,
        quantity: params.quantity,
        buyerName: params.buyerName,
        buyerCompanyName: params.buyerCompanyName,
        buyerPhone: params.buyerPhone,
        estimatedUnitPrice: params.estimatedUnitPrice,
        estimatedDays: params.estimatedDays,
        appUrl: getAppUrl(),
      }),
    });

    if (error) {
      console.error('[Resend] OfferAcceptedEmail hatası:', error);
      return { sent: false, error: error.message };
    }

    return { sent: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Bilinmeyen e-posta hatası';
    console.error('[Resend] OfferAcceptedEmail istisnası:', message);
    return { sent: false, error: message };
  }
}

export interface DispatchRfqResult {
  status: number;
  success: boolean;
  message: string;
  sentCount: number;
  failedCount: number;
}

/**
 * Yeni açılan bir RFQ talebine uzmanlık kategorisi eşleşen kayıtlı üreticileri
 * veritabanından bulup Resend üzerinden toplu e-posta bildirimi gönderir.
 * Hem Server Action hem de /api/webhooks/rfq-created endpoint'i tarafından kullanılır.
 */
export async function dispatchNewRfqNotifications(
  requestId: string
): Promise<DispatchRfqResult> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return {
      status: 503,
      success: false,
      message: 'Sunucu veritabanı anahtarları henüz yapılandırılmamış.',
      sentCount: 0,
      failedCount: 0,
    };
  }

  const adminClient = createAdminSupabaseClient();

  const { data: rfq, error: rfqError } = await adminClient
    .from('rfq_requests')
    .select(
      'id, buyer_id, title, request_type, main_category, quantity, target_unit_price, deadline_text, fabric_specs, status'
    )
    .eq('id', requestId)
    .single();

  if (rfqError || !rfq) {
    return {
      status: 404,
      success: false,
      message: 'Talep bulunamadı.',
      sentCount: 0,
      failedCount: 0,
    };
  }

  if (rfq.status !== 'open') {
    return {
      status: 200,
      success: true,
      message: 'Talep kapalı olduğu için bildirim gönderilmedi.',
      sentCount: 0,
      failedCount: 0,
    };
  }

  const { data: matchedSpecialties, error: specError } = await adminClient
    .from('company_specialties')
    .select('company_id')
    .eq('main_category', rfq.main_category);

  if (specError) {
    throw specError;
  }

  const companyIds = Array.from(
    new Set((matchedSpecialties ?? []).map((item) => item.company_id))
  );

  if (companyIds.length === 0) {
    return {
      status: 200,
      success: true,
      message: 'Bu kategoride eşleşen üretici bulunamadı.',
      sentCount: 0,
      failedCount: 0,
    };
  }

  const { data: companies, error: compError } = await adminClient
    .from('companies')
    .select('id, name, owner_id')
    .in('id', companyIds)
    .not('owner_id', 'is', null);

  if (compError) {
    throw compError;
  }

  const ownerToCompany = new Map<string, string>();
  for (const company of companies ?? []) {
    if (company.owner_id && company.owner_id !== rfq.buyer_id) {
      ownerToCompany.set(company.owner_id, company.name);
    }
  }

  const ownerIds = Array.from(ownerToCompany.keys());
  if (ownerIds.length === 0) {
    return {
      status: 200,
      success: true,
      message: 'Bildirim gönderilecek kayıtlı üretici hesabı bulunamadı.',
      sentCount: 0,
      failedCount: 0,
    };
  }

  const { data: supplierProfiles, error: profileError } = await adminClient
    .from('profiles')
    .select('id, full_name, email')
    .in('id', ownerIds);

  if (profileError) {
    throw profileError;
  }

  const seenEmails = new Set<string>();
  const recipients: RfqNotificationRecipient[] = [];

  for (const profile of supplierProfiles ?? []) {
    const normalizedEmail = profile.email.trim().toLowerCase();
    if (!normalizedEmail || seenEmails.has(normalizedEmail)) continue;
    seenEmails.add(normalizedEmail);

    recipients.push({
      email: normalizedEmail,
      supplierName: profile.full_name,
      companyName: ownerToCompany.get(profile.id) ?? 'Firmanız',
    });
  }

  const result = await sendNewRfqNotificationBatch({
    recipients,
    requestId: rfq.id,
    title: rfq.title,
    requestType: rfq.request_type,
    mainCategory: rfq.main_category,
    quantity: rfq.quantity,
    targetUnitPrice: rfq.target_unit_price,
    deadlineText: rfq.deadline_text,
    fabricSpecs: rfq.fabric_specs,
  });

  return {
    status: 200,
    success: true,
    message: `${result.sentCount} üreticiye yeni talep bildirimi gönderildi.`,
    sentCount: result.sentCount,
    failedCount: result.failedCount,
  };
}
