'use server';

import { revalidatePath } from 'next/cache';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import {
  createRfqSchema,
  submitOfferSchema,
  type CreateRfqInput,
  type SubmitOfferInput,
} from '@/lib/validations';
import {
  dispatchNewRfqNotifications,
  sendNewOfferReceivedEmail,
  sendOfferAcceptedEmail,
} from '@/lib/resend';
import {
  checkDistributedRateLimit,
  getClientIdentifier,
} from '@/lib/rate-limit';
import type { ActionResponse, OfferStatus } from '@/types/database';

export async function createRfqAction(
  input: CreateRfqInput
): Promise<ActionResponse<{ requestId: string }>> {
  try {
    const rate = await checkDistributedRateLimit({
      key: `rfq:create:${getClientIdentifier()}`,
      limit: 6,
      windowMs: 60 * 60 * 1000,
    });
    if (!rate.allowed) {
      return {
        success: false,
        message: 'Saatlik yeni talep limitine ulaştınız. Lütfen biraz sonra tekrar deneyin.',
      };
    }

    const parsed = createRfqSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: 'Lütfen talep formundaki eksikleri kontrol edin.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    if (!isSupabaseConfigured()) {
      return {
        success: true,
        message: 'Üretim talebiniz demo modunda oluşturuldu!',
        data: { requestId: '33333333-3333-4333-8333-333333333301' },
      };
    }

    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message: 'Üretim talebi oluşturmak için giriş yapmalısınız.',
      };
    }

    const values = parsed.data;

    const { data: created, error } = await supabase
      .from('rfq_requests')
      .insert({
        buyer_id: user.id,
        title: values.title,
        request_type: values.request_type,
        main_category: values.main_category,
        quantity: values.quantity,
        target_unit_price: values.target_unit_price ?? null,
        deadline_text: values.deadline_text,
        fabric_specs: values.fabric_specs,
        description: values.description,
        reference_images: values.reference_images,
        status: 'open',
      })
      .select('id')
      .single();

    if (error || !created) {
      console.error('[createRfqAction] DB hatası:', error);
      return {
        success: false,
        message: 'Üretim talebiniz oluşturulamadı. Lütfen tekrar deneyin.',
      };
    }

    // Eşleşen üreticilere toplu bildirim gönder (serverless ortamda kesilmemesi için doğrudan await)
    try {
      await dispatchNewRfqNotifications(created.id);
    } catch (notifyErr) {
      console.warn('[createRfqAction] Üretici bildirim e-postaları gönderilemedi:', notifyErr);
    }

    revalidatePath('/talepler');
    revalidatePath('/panel/taleplerim');
    revalidatePath('/');

    return {
      success: true,
      message:
        'Üretim talebiniz yayınlandı! İlgili kategorideki onaylı üreticilere bildirim gönderiliyor.',
      data: { requestId: created.id },
    };
  } catch (err) {
    console.error('[createRfqAction] Hata:', err);
    return {
      success: false,
      message: 'Talep oluşturulurken beklenmeyen bir sunucu hatası oluştu.',
    };
  }
}

export async function closeRfqAction(requestId: string): Promise<ActionResponse> {
  try {
    if (!isSupabaseConfigured()) {
      return {
        success: false,
        message: 'Veritabanı bağlantısı henüz yapılandırılmamış.',
      };
    }

    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message: 'Bu işlem için giriş yapmalısınız.',
      };
    }

    const { error } = await supabase
      .from('rfq_requests')
      .update({ status: 'closed' })
      .eq('id', requestId)
      .eq('buyer_id', user.id);

    if (error) {
      return {
        success: false,
        message: 'Talep kapatılamadı.',
      };
    }

    revalidatePath('/talepler');
    revalidatePath(`/talepler/${requestId}`);
    revalidatePath('/panel/taleplerim');

    return {
      success: true,
      message: 'Talebiniz yeni tekliflere kapatıldı.',
    };
  } catch (err) {
    console.error('[closeRfqAction] Hata:', err);
    return {
      success: false,
      message: 'Talep kapatılırken beklenmeyen bir hata oluştu.',
    };
  }
}

export async function reopenRfqAction(requestId: string): Promise<ActionResponse> {
  try {
    if (!isSupabaseConfigured()) {
      return {
        success: false,
        message: 'Veritabanı bağlantısı henüz yapılandırılmamış.',
      };
    }

    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message: 'Bu işlem için giriş yapmalısınız.',
      };
    }

    const { error } = await supabase
      .from('rfq_requests')
      .update({ status: 'open' })
      .eq('id', requestId)
      .eq('buyer_id', user.id);

    if (error) {
      return {
        success: false,
        message: 'Talep tekrar açılamadı.',
      };
    }

    revalidatePath('/talepler');
    revalidatePath(`/talepler/${requestId}`);
    revalidatePath('/panel/taleplerim');

    return {
      success: true,
      message: 'Talebiniz yeniden tekliflere açıldı.',
    };
  } catch (err) {
    console.error('[reopenRfqAction] Hata:', err);
    return {
      success: false,
      message: 'Talep açılırken beklenmeyen bir hata oluştu.',
    };
  }
}

export async function submitOfferAction(
  input: SubmitOfferInput
): Promise<ActionResponse<{ offerId: string }>> {
  try {
    const rate = await checkDistributedRateLimit({
      key: `rfq:offer:${getClientIdentifier()}`,
      limit: 20,
      windowMs: 60 * 60 * 1000,
    });
    if (!rate.allowed) {
      return {
        success: false,
        message: 'Saatlik teklif gönderme limitine ulaştınız. Lütfen biraz sonra tekrar deneyin.',
      };
    }

    const parsed = submitOfferSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: 'Lütfen teklif formundaki alanları kontrol edin.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    if (!isSupabaseConfigured()) {
      return {
        success: true,
        message: 'Teklifiniz marka sahibine demo modunda iletildi!',
        data: { offerId: '55555555-5555-4555-8555-555555555599' },
      };
    }

    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message: 'Teklif göndermek için üretici hesabınızla giriş yapmalısınız.',
      };
    }

    const values = parsed.data;

    // 1. Firmanın kullanıcıya ait olduğunu doğrula
    const { data: company, error: compErr } = await supabase
      .from('companies')
      .select('id, name, district, is_verified, whatsapp_number, owner_id')
      .eq('id', values.company_id)
      .single();

    if (compErr || !company || company.owner_id !== user.id) {
      return {
        success: false,
        message: 'Sadece kendi onaylı/kayıtlı firmanız adına teklif gönderebilirsiniz.',
      };
    }

    // 2. Talebi kontrol et
    const { data: rfq, error: rfqErr } = await supabase
      .from('rfq_requests')
      .select('id, title, buyer_id, status')
      .eq('id', values.request_id)
      .single();

    if (rfqErr || !rfq) {
      return {
        success: false,
        message: 'Teklif verilmek istenen talep bulunamadı.',
      };
    }

    if (rfq.status !== 'open') {
      return {
        success: false,
        message: 'Bu talep yeni tekliflere kapatılmıştır.',
      };
    }

    if (rfq.buyer_id === user.id) {
      return {
        success: false,
        message: 'Kendi açtığınız talebe teklif gönderemezsiniz.',
      };
    }

    // 3. Teklifi kaydet
    const { data: offer, error: offerErr } = await supabase
      .from('rfq_offers')
      .insert({
        request_id: values.request_id,
        company_id: values.company_id,
        supplier_id: user.id,
        estimated_unit_price: values.estimated_unit_price,
        estimated_days: values.estimated_days,
        message: values.message,
        status: 'pending',
      })
      .select('id')
      .single();

    if (offerErr || !offer) {
      if (offerErr?.code === '23505') {
        return {
          success: false,
          message: 'Bu talebe firmanız adına zaten bir teklif gönderdiniz.',
        };
      }
      console.error('[submitOfferAction] DB hatası:', offerErr);
      return {
        success: false,
        message: 'Teklifiniz gönderilemedi. Lütfen tekrar deneyin.',
      };
    }

    // 4. Etkileşim istatistiğini kaydet
    await supabase.from('lead_interactions').insert({
      request_id: values.request_id,
      company_id: values.company_id,
      buyer_id: rfq.buyer_id,
      interaction_type: 'offer_sent',
    });

    // 5. Marka sahibine Resend ile yeni teklif e-postası gönder
    try {
      const adminClient = createAdminSupabaseClient();
      const { data: buyerProfile } = await adminClient
        .from('profiles')
        .select('full_name, email')
        .eq('id', rfq.buyer_id)
        .single();

      if (buyerProfile?.email) {
        await sendNewOfferReceivedEmail({
          to: buyerProfile.email,
          buyerName: buyerProfile.full_name,
          requestTitle: rfq.title,
          companyName: company.name,
          companyDistrict: company.district,
          companyVerified: company.is_verified,
          companyWhatsapp: company.whatsapp_number,
          estimatedUnitPrice: values.estimated_unit_price,
          estimatedDays: values.estimated_days,
          message: values.message,
        });
      }
    } catch (mailErr) {
      console.warn('[submitOfferAction] Teklif bildirimi maili gönderilemedi:', mailErr);
    }

    revalidatePath(`/talepler/${values.request_id}`);
    revalidatePath('/panel/tekliflerim');
    revalidatePath('/panel/taleplerim');

    return {
      success: true,
      message: 'Teklifiniz marka sahibine başarıyla iletildi!',
      data: { offerId: offer.id },
    };
  } catch (err) {
    console.error('[submitOfferAction] Hata:', err);
    return {
      success: false,
      message: 'Teklif gönderilirken beklenmeyen bir sunucu hatası oluştu.',
    };
  }
}

export async function respondToOfferAction(params: {
  offerId: string;
  status: Extract<OfferStatus, 'accepted' | 'rejected'>;
  closeRequest?: boolean;
}): Promise<ActionResponse> {
  try {
    if (!isSupabaseConfigured()) {
      return {
        success: true,
        message:
          params.status === 'accepted'
            ? params.closeRequest
              ? 'Teklif kabul edildi ve talep yeni tekliflere kapatıldı!'
              : 'Teklif kabul edildi! Üreticiyle WhatsApp üzerinden ilerleyebilirsiniz.'
            : 'Teklif reddedildi olarak işaretlendi.',
      };
    }

    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message: 'Bu işlem için giriş yapmalısınız.',
      };
    }

    // Teklifi ve bağlı talebi kontrol et
    const { data: offer, error: fetchErr } = await supabase
      .from('rfq_offers')
      .select('id, request_id, company_id, supplier_id, estimated_unit_price, estimated_days')
      .eq('id', params.offerId)
      .single();

    if (fetchErr || !offer) {
      return {
        success: false,
        message: 'Teklif bulunamadı.',
      };
    }

    const { data: requestRow } = await supabase
      .from('rfq_requests')
      .select('id, buyer_id, title, quantity')
      .eq('id', offer.request_id)
      .single();

    if (!requestRow || requestRow.buyer_id !== user.id) {
      return {
        success: false,
        message: 'Yalnızca kendi taleplerinize gelen teklifleri değerlendirebilirsiniz.',
      };
    }

    const { error: updateErr } = await supabase
      .from('rfq_offers')
      .update({ status: params.status })
      .eq('id', params.offerId);

    if (updateErr) {
      return {
        success: false,
        message: 'Teklif durumu güncellenemedi.',
      };
    }

    // Kabul edildiğinde istenirse talebi kapat ve üreticiye e-posta gönder
    if (params.status === 'accepted') {
      if (params.closeRequest) {
        await supabase
          .from('rfq_requests')
          .update({ status: 'closed' })
          .eq('id', offer.request_id)
          .eq('buyer_id', user.id);
      }

      try {
        const adminClient = createAdminSupabaseClient();
        const [supplierRes, buyerRes, companyRes] = await Promise.all([
          adminClient
            .from('profiles')
            .select('full_name, email')
            .eq('id', offer.supplier_id)
            .single(),
          adminClient
            .from('profiles')
            .select('full_name, company_name, phone')
            .eq('id', user.id)
            .single(),
          adminClient
            .from('companies')
            .select('name')
            .eq('id', offer.company_id)
            .single(),
        ]);

        if (supplierRes.data?.email) {
          await sendOfferAcceptedEmail({
            to: supplierRes.data.email,
            supplierName: supplierRes.data.full_name,
            companyName: companyRes.data?.name ?? 'Firmanız',
            requestTitle: requestRow.title,
            quantity: requestRow.quantity,
            buyerName: buyerRes.data?.full_name ?? 'Marka Sahibi',
            buyerCompanyName: buyerRes.data?.company_name ?? null,
            buyerPhone: buyerRes.data?.phone ?? null,
            estimatedUnitPrice: offer.estimated_unit_price,
            estimatedDays: offer.estimated_days,
          });
        }
      } catch (mailErr) {
        console.warn('[respondToOfferAction] Kabul e-postası gönderilemedi:', mailErr);
      }
    }

    revalidatePath('/talepler');
    revalidatePath('/panel/taleplerim');
    revalidatePath('/panel/tekliflerim');
    revalidatePath(`/talepler/${offer.request_id}`);

    return {
      success: true,
      message:
        params.status === 'accepted'
          ? params.closeRequest
            ? 'Teklif kabul edildi, üreticiye bildirim gönderildi ve talep kapatıldı!'
            : 'Teklif kabul edildi! Üreticiye bildirim gönderildi, WhatsApp üzerinden ilerleyebilirsiniz.'
          : 'Teklif reddedildi olarak işaretlendi.',
    };
  } catch (err) {
    console.error('[respondToOfferAction] Hata:', err);
    return {
      success: false,
      message: 'Teklif değerlendirilirken beklenmeyen bir hata oluştu.',
    };
  }
}

export async function deleteRfqAction(
  requestId: string
): Promise<ActionResponse> {
  try {
    if (!isSupabaseConfigured()) {
      return {
        success: true,
        message: 'Üretim talebiniz demo modunda silindi.',
      };
    }

    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message: 'Bu işlem için giriş yapmalısınız.',
      };
    }

    const { error } = await supabase
      .from('rfq_requests')
      .delete()
      .eq('id', requestId)
      .eq('buyer_id', user.id);

    if (error) {
      console.error('[deleteRfqAction] DB hatası:', error);
      return {
        success: false,
        message: 'Talep silinemedi. Lütfen tekrar deneyin.',
      };
    }

    revalidatePath('/talepler');
    revalidatePath('/panel/taleplerim');
    revalidatePath('/panel/musteri');
    revalidatePath('/');

    return {
      success: true,
      message: 'Üretim talebiniz kalıcı olarak silindi.',
    };
  } catch (err) {
    console.error('[deleteRfqAction] Hata:', err);
    return {
      success: false,
      message: 'Talep silinirken beklenmeyen bir hata oluştu.',
    };
  }
}

export async function withdrawOfferAction(
  offerId: string
): Promise<ActionResponse> {
  try {
    if (!isSupabaseConfigured()) {
      return {
        success: true,
        message: 'Teklifiniz demo modunda geri çekildi.',
      };
    }

    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message: 'Bu işlem için giriş yapmalısınız.',
      };
    }

    const { data: existing } = await supabase
      .from('rfq_offers')
      .select('id, request_id, supplier_id, status')
      .eq('id', offerId)
      .single();

    if (!existing || existing.supplier_id !== user.id) {
      return {
        success: false,
        message: 'Yalnızca kendi gönderdiğiniz teklifleri geri çekebilirsiniz.',
      };
    }

    if (existing.status !== 'pending') {
      return {
        success: false,
        message: 'Yalnızca değerlendirme bekleyen teklifler geri çekilebilir.',
      };
    }

    const { error } = await supabase
      .from('rfq_offers')
      .delete()
      .eq('id', offerId)
      .eq('supplier_id', user.id);

    if (error) {
      console.error('[withdrawOfferAction] DB hatası:', error);
      return {
        success: false,
        message: 'Teklif geri çekilemedi.',
      };
    }

    revalidatePath('/panel/tekliflerim');
    revalidatePath('/panel/taleplerim');
    revalidatePath(`/talepler/${existing.request_id}`);

    return {
      success: true,
      message: 'Teklifiniz başarıyla geri çekildi.',
    };
  } catch (err) {
    console.error('[withdrawOfferAction] Hata:', err);
    return {
      success: false,
      message: 'Teklif geri çekilirken beklenmeyen bir hata oluştu.',
    };
  }
}
