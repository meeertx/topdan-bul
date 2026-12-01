'use server';

import { revalidatePath } from 'next/cache';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import {
  companyFormSchema,
  type CompanyFormInput,
} from '@/lib/validations';
import {
  generateTurkishSlug,
  getDistrictDefaultCoords,
  sanitizeInstagramHandle,
} from '@/lib/utils';
import { toggleMockFavoriteId } from '@/lib/mock-auth';
import type { ActionResponse } from '@/types/database';

async function generateUniqueCompanySlug(
  baseName: string,
  excludeCompanyId?: string
): Promise<string> {
  const supabase = createServerSupabaseClient();
  const baseSlug = generateTurkishSlug(baseName);

  const { data: existing } = await supabase
    .from('companies')
    .select('id, slug')
    .eq('slug', baseSlug)
    .maybeSingle();

  if (!existing || existing.id === excludeCompanyId) {
    return baseSlug;
  }

  const randomSuffix = Math.random().toString(36).slice(2, 6);
  return generateTurkishSlug(baseName, randomSuffix);
}

export async function upsertCompanyAction(
  input: CompanyFormInput,
  existingCompanyId?: string
): Promise<ActionResponse<{ companyId: string; slug: string }>> {
  try {
    const parsed = companyFormSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: 'Lütfen firma formundaki zorunlu alanları kontrol edin.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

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
        message: 'Firma profili oluşturmak için giriş yapmalısınız.',
      };
    }

    // Yalnızca üretici veya yönetici hesapları firma vitrini oluşturabilir/düzenleyebilir
    const { data: actorProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (actorProfile?.role === 'buyer') {
      return {
        success: false,
        message:
          'Müşteri hesapları mağaza vitrini oluşturamaz. Üretici/toptancı hesabı ile devam edin.',
      };
    }

    const values = parsed.data;
    const defaultCoords = getDistrictDefaultCoords(values.district);
    const latitude = values.latitude ?? defaultCoords.lat;
    const longitude = values.longitude ?? defaultCoords.lng;
    const instagram = sanitizeInstagramHandle(values.instagram_handle);
    const coverImage =
      values.cover_image_url && values.cover_image_url.trim().length > 0
        ? values.cover_image_url.trim()
        : values.gallery_urls[0] ?? null;

    let targetCompanyId = existingCompanyId;
    let targetSlug = '';

    if (existingCompanyId) {
      // Sahiplik doğrulaması
      const { data: owned, error: ownerErr } = await supabase
        .from('companies')
        .select('id, slug, owner_id')
        .eq('id', existingCompanyId)
        .single();

      if (ownerErr || !owned || owned.owner_id !== user.id) {
        return {
          success: false,
          message: 'Bu firmayı düzenleme yetkiniz bulunmuyor.',
        };
      }

      targetSlug = owned.slug;

      const { error: updateError } = await supabase
        .from('companies')
        .update({
          name: values.name,
          company_type: values.company_type,
          description: values.description,
          min_order_qty: values.min_order_qty,
          monthly_capacity: values.monthly_capacity ?? null,
          lead_time_days: values.lead_time_days,
          district: values.district,
          neighborhood: values.neighborhood ?? null,
          full_address: values.full_address ?? null,
          latitude,
          longitude,
          whatsapp_number: values.whatsapp_number,
          phone_number: values.phone_number ?? null,
          instagram_handle: instagram,
          cover_image_url: coverImage,
          gallery_urls: values.gallery_urls,
        })
        .eq('id', existingCompanyId);

      if (updateError) {
        console.error('[upsertCompanyAction] Güncelleme hatası:', updateError);
        return {
          success: false,
          message: 'Firma bilgileri güncellenemedi.',
        };
      }
    } else {
      targetSlug = await generateUniqueCompanySlug(values.name);

      const { data: inserted, error: insertError } = await supabase
        .from('companies')
        .insert({
          owner_id: user.id,
          slug: targetSlug,
          name: values.name,
          company_type: values.company_type,
          description: values.description,
          min_order_qty: values.min_order_qty,
          monthly_capacity: values.monthly_capacity ?? null,
          lead_time_days: values.lead_time_days,
          district: values.district,
          neighborhood: values.neighborhood ?? null,
          full_address: values.full_address ?? null,
          latitude,
          longitude,
          whatsapp_number: values.whatsapp_number,
          phone_number: values.phone_number ?? null,
          instagram_handle: instagram,
          cover_image_url: coverImage,
          gallery_urls: values.gallery_urls,
        })
        .select('id, slug')
        .single();

      if (insertError || !inserted) {
        console.error('[upsertCompanyAction] Ekleme hatası:', insertError);
        return {
          success: false,
          message: 'Firma profili oluşturulamadı. Lütfen tekrar deneyin.',
        };
      }

      targetCompanyId = inserted.id;
      targetSlug = inserted.slug;
    }

    if (!targetCompanyId) {
      return {
        success: false,
        message: 'Firma kaydı doğrulanamadı.',
      };
    }

    // Aynı ana kategoride mükerrer kayıtları birleştirip uzmanlık etiketlerini senkronize et
    const mergedSpecialtiesMap = new Map<
      string,
      { sub_tags: Set<string>; fabric_types: Set<string> }
    >();

    for (const spec of values.specialties) {
      const key = spec.main_category.trim();
      const existingSpec = mergedSpecialtiesMap.get(key) ?? {
        sub_tags: new Set<string>(),
        fabric_types: new Set<string>(),
      };
      for (const tag of spec.sub_tags) existingSpec.sub_tags.add(tag);
      for (const fab of spec.fabric_types) existingSpec.fabric_types.add(fab);
      mergedSpecialtiesMap.set(key, existingSpec);
    }

    const { error: deleteSpecErr } = await supabase
      .from('company_specialties')
      .delete()
      .eq('company_id', targetCompanyId);

    if (deleteSpecErr) {
      console.error('[upsertCompanyAction] Uzmanlık temizleme hatası:', deleteSpecErr);
      return {
        success: false,
        message: 'Firma kaydedildi ancak uzmanlık etiketleri güncellenemedi.',
      };
    }

    const specialtyRows = Array.from(mergedSpecialtiesMap.entries()).map(
      ([main_category, sets]) => ({
        company_id: targetCompanyId as string,
        main_category,
        sub_tags: Array.from(sets.sub_tags),
        fabric_types: Array.from(sets.fabric_types),
      })
    );

    const { error: specInsertError } = await supabase
      .from('company_specialties')
      .insert(specialtyRows);

    if (specInsertError) {
      console.error('[upsertCompanyAction] Uzmanlık hatası:', specInsertError);
      return {
        success: false,
        message: 'Firma kaydedildi ancak uzmanlık etiketleri kaydedilirken hata oluştu.',
      };
    }

    revalidatePath('/panel/firmam');
    revalidatePath('/kesfet');
    revalidatePath(`/firma/${targetSlug}`);
    revalidatePath('/');

    return {
      success: true,
      message: existingCompanyId
        ? 'Firma profiliniz ve uzmanlık alanlarınız güncellendi.'
        : 'Firma profiliniz TopdanBul vitrininde yayınlandı!',
      data: {
        companyId: targetCompanyId,
        slug: targetSlug,
      },
    };
  } catch (err) {
    console.error('[upsertCompanyAction] Beklenmeyen hata:', err);
    return {
      success: false,
      message: 'Firma kaydedilirken beklenmeyen bir sunucu hatası oluştu.',
    };
  }
}

export async function updateCompanyGalleryAction(params: {
  companyId: string;
  coverImageUrl: string | null;
  galleryUrls: string[];
}): Promise<ActionResponse> {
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
        message: 'Galeri güncellemek için giriş yapmalısınız.',
      };
    }

    const { data: company, error: fetchError } = await supabase
      .from('companies')
      .select('id, slug, owner_id')
      .eq('id', params.companyId)
      .single();

    if (fetchError || !company || company.owner_id !== user.id) {
      return {
        success: false,
        message: 'Bu firmanın galerisini düzenleme yetkiniz yok.',
      };
    }

    const { error: updateError } = await supabase
      .from('companies')
      .update({
        cover_image_url: params.coverImageUrl,
        gallery_urls: params.galleryUrls,
      })
      .eq('id', params.companyId);

    if (updateError) {
      return {
        success: false,
        message: 'Galeri görselleri güncellenemedi.',
      };
    }

    revalidatePath('/panel/firmam');
    revalidatePath(`/firma/${company.slug}`);
    revalidatePath('/kesfet');

    return {
      success: true,
      message: 'Firma galerisi başarıyla güncellendi.',
    };
  } catch (err) {
    console.error('[updateCompanyGalleryAction] Hata:', err);
    return {
      success: false,
      message: 'Galeri güncellenirken beklenmeyen bir hata oluştu.',
    };
  }
}

export async function toggleFavoriteAction(
  companyId: string
): Promise<ActionResponse<{ isFavorited: boolean }>> {
  try {
    if (!isSupabaseConfigured()) {
      const isFavorited = toggleMockFavoriteId(companyId);
      revalidatePath('/panel/favoriler');
      revalidatePath('/panel/musteri');
      revalidatePath('/kesfet');
      revalidatePath('/');
      return {
        success: true,
        message: isFavorited
          ? 'Firma favorilerinize kaydedildi.'
          : 'Firma favorilerinizden çıkarıldı.',
        data: { isFavorited },
      };
    }

    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message: 'Firmaları favorilere eklemek için giriş yapmalısınız.',
      };
    }

    const { data: existing } = await supabase
      .from('favorites')
      .select('id')
      .eq('user_id', user.id)
      .eq('company_id', companyId)
      .maybeSingle();

    if (existing) {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('id', existing.id);

      if (error) {
        return {
          success: false,
          message: 'Favorilerden çıkarılırken bir hata oluştu.',
        };
      }

      revalidatePath('/panel/favoriler');
      revalidatePath('/kesfet');
      return {
        success: true,
        message: 'Firma favorilerinizden çıkarıldı.',
        data: { isFavorited: false },
      };
    }

    const { error } = await supabase.from('favorites').insert({
      user_id: user.id,
      company_id: companyId,
    });

    if (error) {
      return {
        success: false,
        message: 'Favorilere eklenirken bir hata oluştu.',
      };
    }

    revalidatePath('/panel/favoriler');
    revalidatePath('/kesfet');
    return {
      success: true,
      message: 'Firma favorilerinize kaydedildi.',
      data: { isFavorited: true },
    };
  } catch (err) {
    console.error('[toggleFavoriteAction] Hata:', err);
    return {
      success: false,
      message: 'Favori işlemi sırasında beklenmeyen bir hata oluştu.',
    };
  }
}
