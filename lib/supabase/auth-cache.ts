import { cache } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { getMockSessionProfile } from '@/lib/mock-auth';
import type { Profile } from '@/types/database';

/**
 * Aynı sunucu isteği içinde (RootLayout -> PanelLayout -> Page) tekrar tekrar
 * Supabase Auth ağ çağrısı yapılmasını önleyen React.cache() sarmalayıcısı.
 */
export const getCachedAuthUser = cache(async (): Promise<User | null> => {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user ?? null;
  } catch {
    return null;
  }
});

/**
 * Aynı sunucu isteği içinde profiles tablosuna tek seferde erişir ve sonucu paylaşır.
 */
export const getCachedProfile = cache(async (): Promise<Profile | null> => {
  if (!isSupabaseConfigured()) {
    return getMockSessionProfile();
  }

  const user = await getCachedAuthUser();
  if (!user) return null;

  try {
    const supabase = createServerSupabaseClient();
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    return (data as Profile | null) ?? null;
  } catch {
    return null;
  }
});
