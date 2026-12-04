'use server';

import { revalidatePath } from 'next/cache';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import {
  quickAdminCompanySchema,
  type QuickAdminCompanyInput,
} from '@/lib/validations';
import {
  generateTurkishSlug,
  getDistrictDefaultCoords,
  sanitizeInstagramHandle,
} from '@/lib/utils';
import type { ActionResponse } from '@/types/database';

async function assertAdminUser(): Promise<{
  isAdmin: boolean;
  userId?: string;
}> {
  if (!isSupabaseConfigured()) return { isAdmin: false };

  const supabase = createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { isAdmin: false };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  return {
    isAdmin: profile?.role === 'admin',
    userId: user.id,
  };
}

export async function quickCreateCompanyAction(
  input: QuickAdminCompanyInput
): Promise<ActionResponse<{ companyId: string; slug: string }>> {
  try {
    const auth = await assertAdminUser();
    if (!auth.isAdmin) {
      return {
        success: false,
        message: 'Bu işlem için yalnızca TopdanBul yönetici yetkisi gereklidir.',
      };
    }

    const parsed = quickAdminCompanySchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: 'Lütfen zorunlu saha kayıt alanlarını kontrol edin.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const values = parsed.data;
    const adminClient = createAdminSupabaseClient();

    const baseSlug = generateTurkishSlug(values.name);
    const { data: existingSlug } = await adminClient
      .from('companies')
      .select('id')
      .eq('slug', baseSlug)
      .maybeSingle();

    const finalSlug = existingSlug
      ? generateTurkishSlug(values.name, Math.random().toString(36).slice(2, 6))
      : baseSlug;

    const defaultCoords = getDistrictDefaultCoords(values.district);
    const coverImage =
      values.cover_image_url && values.cover_image_url.trim().length > 0
        ? values.cover_image_url.trim()
        : values.gallery_urls[0] ?? null;

    const { data: created, error: insertError } = await adminClient
      .from('companies')
      .insert({
        owner_id: null,
        slug: finalSlug,
        name: values.name,
        company_type: values.company_type,
        description:
          values.description && values.description.trim().length > 0
            ? values.description.trim()
            : `${values.district} bölgesinde ${values.main_category} alanında faaliyet gösteren TopdanBul saha onaylı tekstil tedarikçisi.`,
        min_order_qty: values.min_order_qty,
        monthly_capacity: values.monthly_capacity ?? null,
        lead_time_days: values.lead_time_days,
        district: values.district,
        neighborhood: values.neighborhood ?? null,
        full_address: values.full_address ?? null,
        latitude: values.latitude ?? defaultCoords.lat,
        longitude: values.longitude ?? defaultCoords.lng,
        whatsapp_number: values.whatsapp_number,
        phone_number: values.phone_number ?? null,
        instagram_handle: sanitizeInstagramHandle(values.instagram_handle),
        is_verified: values.is_verified,
        is_featured: values.is_featured,
        cover_image_url: coverImage,
        gallery_urls: values.gallery_urls,
      })
      .select('id, slug')
      .single();

    if (insertError || !created) {
      console.error('[quickCreateCompanyAction] DB hatası:', insertError);
      return {
        success: false,
        message: 'Firma sahadan kaydedilemedi. Lütfen tekrar deneyin.',
      };
    }

    const { error: specErr } = await adminClient
      .from('company_specialties')
      .insert({
        company_id: created.id,
        main_category: values.main_category,
        sub_tags: values.sub_tags,
        fabric_types: values.fabric_types,
      });

    if (specErr) {
      console.error('[quickCreateCompanyAction] Uzmanlık hatası:', specErr);
    }

    revalidatePath('/admin/hizli-ekle');
    revalidatePath('/kesfet');
    revalidatePath('/');

    return {
      success: true,
      message: `"${values.name}" 60 saniyelik saha kaydıyla yayına alındı!`,
      data: {
        companyId: created.id,
        slug: created.slug,
      },
    };
  } catch (err) {
    console.error('[quickCreateCompanyAction] Hata:', err);
    return {
      success: false,
      message: 'Saha kaydı sırasında beklenmeyen bir sunucu hatası oluştu.',
    };
  }
}

export async function quickUpdateCompanyAction(
  companyId: string,
  input: QuickAdminCompanyInput
): Promise<ActionResponse<{ companyId: string; slug: string }>> {
  try {
    const auth = await assertAdminUser();
    if (!auth.isAdmin) {
      return {
        success: false,
        message: 'Bu işlem için yalnızca TopdanBul yönetici yetkisi gereklidir.',
      };
    }

    const parsed = quickAdminCompanySchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: 'Lütfen zorunlu alanları kontrol edin.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const values = parsed.data;
    const adminClient = createAdminSupabaseClient();
    const defaultCoords = getDistrictDefaultCoords(values.district);
    const coverImage =
      values.cover_image_url && values.cover_image_url.trim().length > 0
        ? values.cover_image_url.trim()
        : values.gallery_urls[0] ?? null;

    const { data: updated, error: updateError } = await adminClient
      .from('companies')
      .update({
        name: values.name,
        company_type: values.company_type,
        description:
          values.description && values.description.trim().length > 0
            ? values.description.trim()
            : `${values.district} bölgesinde ${values.main_category} alanında faaliyet gösteren TopdanBul onaylı tekstil tedarikçisi.`,
        min_order_qty: values.min_order_qty,
        monthly_capacity: values.monthly_capacity ?? null,
        lead_time_days: values.lead_time_days,
        district: values.district,
        neighborhood: values.neighborhood ?? null,
        full_address: values.full_address ?? null,
        latitude: values.latitude ?? defaultCoords.lat,
        longitude: values.longitude ?? defaultCoords.lng,
        whatsapp_number: values.whatsapp_number,
        phone_number: values.phone_number ?? null,
        instagram_handle: sanitizeInstagramHandle(values.instagram_handle),
        is_verified: values.is_verified,
        is_featured: values.is_featured,
        cover_image_url: coverImage,
        gallery_urls: values.gallery_urls,
      })
      .eq('id', companyId)
      .select('id, slug')
      .single();

    if (updateError || !updated) {
      console.error('[quickUpdateCompanyAction] DB hatası:', updateError);
      return {
        success: false,
        message: 'Firma güncellenemedi.',
      };
    }

    await adminClient
      .from('company_specialties')
      .delete()
      .eq('company_id', companyId);

    await adminClient.from('company_specialties').insert({
      company_id: companyId,
      main_category: values.main_category,
      sub_tags: values.sub_tags,
      fabric_types: values.fabric_types,
    });

    revalidatePath('/admin/hizli-ekle');
    revalidatePath('/kesfet');
    revalidatePath(`/firma/${updated.slug}`);
    revalidatePath('/');

    return {
      success: true,
      message: `"${values.name}" başarıyla güncellendi!`,
      data: {
        companyId: updated.id,
        slug: updated.slug,
      },
    };
  } catch (err) {
    console.error('[quickUpdateCompanyAction] Hata:', err);
    return {
      success: false,
      message: 'Güncelleme sırasında beklenmeyen bir sunucu hatası oluştu.',
    };
  }
}

export async function toggleCompanyVerifiedAction(params: {
  companyId: string;
  isVerified: boolean;
}): Promise<ActionResponse> {
  try {
    const auth = await assertAdminUser();
    if (!auth.isAdmin) {
      return {
        success: false,
        message: 'Yönetici yetkisi gereklidir.',
      };
    }

    const adminClient = createAdminSupabaseClient();
    const { data, error } = await adminClient
      .from('companies')
      .update({ is_verified: params.isVerified })
      .eq('id', params.companyId)
      .select('slug')
      .single();

    if (error || !data) {
      return {
        success: false,
        message: 'Onay durumu güncellenemedi.',
      };
    }

    revalidatePath('/admin/hizli-ekle');
    revalidatePath('/kesfet');
    revalidatePath(`/firma/${data.slug}`);
    revalidatePath('/');

    return {
      success: true,
      message: params.isVerified
        ? 'Firma "Onaylı Üretici" olarak işaretlendi.'
        : 'Firmanın onay rozeti kaldırıldı.',
    };
  } catch (err) {
    console.error('[toggleCompanyVerifiedAction] Hata:', err);
    return {
      success: false,
      message: 'İşlem sırasında beklenmeyen bir hata oluştu.',
    };
  }
}

export async function toggleCompanyFeaturedAction(params: {
  companyId: string;
  isFeatured: boolean;
}): Promise<ActionResponse> {
  try {
    const auth = await assertAdminUser();
    if (!auth.isAdmin) {
      return {
        success: false,
        message: 'Yönetici yetkisi gereklidir.',
      };
    }

    const adminClient = createAdminSupabaseClient();
    const { data, error } = await adminClient
      .from('companies')
      .update({ is_featured: params.isFeatured })
      .eq('id', params.companyId)
      .select('slug')
      .single();

    if (error || !data) {
      return {
        success: false,
        message: 'Öne çıkarma durumu güncellenemedi.',
      };
    }

    revalidatePath('/admin/hizli-ekle');
    revalidatePath('/kesfet');
    revalidatePath(`/firma/${data.slug}`);
    revalidatePath('/');

    return {
      success: true,
      message: params.isFeatured
        ? 'Firma ana sayfada öne çıkarıldı.'
        : 'Firma öne çıkanlardan kaldırıldı.',
    };
  } catch (err) {
    console.error('[toggleCompanyFeaturedAction] Hata:', err);
    return {
      success: false,
      message: 'İşlem sırasında beklenmeyen bir hata oluştu.',
    };
  }
}

export async function deleteCompanyAdminAction(
  companyId: string
): Promise<ActionResponse> {
  try {
    const auth = await assertAdminUser();
    if (!auth.isAdmin) {
      return {
        success: false,
        message: 'Yönetici yetkisi gereklidir.',
      };
    }

    const adminClient = createAdminSupabaseClient();
    const { error } = await adminClient
      .from('companies')
      .delete()
      .eq('id', companyId);

    if (error) {
      return {
        success: false,
        message: 'Firma silinemedi.',
      };
    }

    revalidatePath('/admin/hizli-ekle');
    revalidatePath('/kesfet');
    revalidatePath('/');

    return {
      success: true,
      message: 'Firma kaydı kalıcı olarak silindi.',
    };
  } catch (err) {
    console.error('[deleteCompanyAdminAction] Hata:', err);
    return {
      success: false,
      message: 'Silme işlemi sırasında hata oluştu.',
    };
  }
}

export async function toggleRfqStatusAdminAction(params: {
  requestId: string;
  status: 'open' | 'closed';
}): Promise<ActionResponse> {
  try {
    const auth = await assertAdminUser();
    if (!auth.isAdmin) {
      return {
        success: false,
        message: 'Yönetici yetkisi gereklidir.',
      };
    }

    const adminClient = createAdminSupabaseClient();
    const { error } = await adminClient
      .from('rfq_requests')
      .update({ status: params.status })
      .eq('id', params.requestId);

    if (error) {
      return {
        success: false,
        message: 'Talep durumu güncellenemedi.',
      };
    }

    revalidatePath('/admin/hizli-ekle');
    revalidatePath('/talepler');
    revalidatePath(`/talepler/${params.requestId}`);
    revalidatePath('/');

    return {
      success: true,
      message:
        params.status === 'closed'
          ? 'Üretim talebi yönetici tarafından kapatıldı.'
          : 'Üretim talebi yeniden tekliflere açıldı.',
    };
  } catch (err) {
    console.error('[toggleRfqStatusAdminAction] Hata:', err);
    return {
      success: false,
      message: 'Talep durumu değiştirilirken hata oluştu.',
    };
  }
}

export async function deleteRfqAdminAction(
  requestId: string
): Promise<ActionResponse> {
  try {
    const auth = await assertAdminUser();
    if (!auth.isAdmin) {
      return {
        success: false,
        message: 'Yönetici yetkisi gereklidir.',
      };
    }

    const adminClient = createAdminSupabaseClient();
    const { error } = await adminClient
      .from('rfq_requests')
      .delete()
      .eq('id', requestId);

    if (error) {
      return {
        success: false,
        message: 'Üretim talebi silinemedi.',
      };
    }

    revalidatePath('/admin/hizli-ekle');
    revalidatePath('/talepler');
    revalidatePath('/');

    return {
      success: true,
      message: 'Üretim talebi kalıcı olarak kaldırıldı.',
    };
  } catch (err) {
    console.error('[deleteRfqAdminAction] Hata:', err);
    return {
      success: false,
      message: 'Silme işlemi sırasında hata oluştu.',
    };
  }
}
