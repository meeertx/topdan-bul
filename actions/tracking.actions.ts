'use server';

import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import {
  trackInteractionSchema,
  type TrackInteractionInput,
} from '@/lib/validations';
import {
  checkDistributedRateLimit,
  getClientIdentifier,
} from '@/lib/rate-limit';
import type { ActionResponse } from '@/types/database';

export async function trackInteractionAction(
  input: TrackInteractionInput
): Promise<ActionResponse> {
  try {
    const parsed = trackInteractionSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: 'Geçersiz etkileşim verisi.',
      };
    }

    const clientIp = getClientIdentifier();

    // Aynı IP'den aynı firmaya 60 saniye içinde mükerrer tıklama kaydını engelle
    const dedupe = await checkDistributedRateLimit({
      key: `lead:dedupe:${clientIp}:${parsed.data.company_id}:${parsed.data.interaction_type}`,
      limit: 1,
      windowMs: 60 * 1000,
    });
    if (!dedupe.allowed) {
      return {
        success: true,
        message: 'Etkileşim zaten kaydedildi.',
      };
    }

    // Genel IP bazlı spam koruması (10 dakikada en fazla 30 tıklama)
    const globalRate = await checkDistributedRateLimit({
      key: `lead:global:${clientIp}`,
      limit: 30,
      windowMs: 10 * 60 * 1000,
    });
    if (!globalRate.allowed) {
      return {
        success: false,
        message: 'Çok sık etkileşim tespit edildi.',
      };
    }

    if (!isSupabaseConfigured()) {
      return {
        success: true,
        message: 'Etkileşim demo modunda işlendi.',
      };
    }

    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from('lead_interactions').insert({
      company_id: parsed.data.company_id,
      interaction_type: parsed.data.interaction_type,
      request_id: parsed.data.request_id ?? null,
      buyer_id: user?.id ?? null,
    });

    if (error) {
      console.error('[trackInteractionAction] DB hatası:', error);
      return {
        success: false,
        message: 'Etkileşim kaydedilemedi.',
      };
    }

    return {
      success: true,
      message: 'Etkileşim kaydedildi.',
    };
  } catch (err) {
    console.error('[trackInteractionAction] Hata:', err);
    return {
      success: false,
      message: 'Etkileşim kaydı sırasında hata oluştu.',
    };
  }
}
