import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

class AdminNoopWebSocket {
  constructor() {
    throw new Error('Realtime WebSocket is not used in admin server clients.');
  }
}

/**
 * Service Role Key kullanan yüksek yetkili sunucu istemcisi.
 * Sadece Server Action, API Route ve Webhook içinde kullanılmalıdır.
 * ASLA istemci tarafına (Client Component) aktarılmamalıdır.
 */
export function createAdminSupabaseClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Admin Supabase istemcisi için NEXT_PUBLIC_SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY gereklidir.'
    );
  }

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    ...(typeof globalThis.WebSocket === 'undefined'
      ? {
          realtime: {
            transport: AdminNoopWebSocket as unknown as typeof WebSocket,
          },
        }
      : {}),
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
