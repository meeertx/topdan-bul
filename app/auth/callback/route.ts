import { NextResponse, type NextRequest } from 'next/server';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';

function sanitizeNextPath(next: string | null): string | null {
  if (!next) return null;
  if (!next.startsWith('/') || next.startsWith('//')) return null;
  return next;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const type = searchParams.get('type');
  const safeNext = sanitizeNextPath(searchParams.get('next'));

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(`${origin}/giris`);
  }

  if (code) {
    const supabase = createServerSupabaseClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      if (type === 'recovery' || safeNext === '/sifre-guncelle') {
        return NextResponse.redirect(`${origin}/sifre-guncelle`);
      }

      if (safeNext) {
        return NextResponse.redirect(`${origin}${safeNext}`);
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();

        const role = profile?.role ?? 'buyer';
        const destination =
          role === 'admin'
            ? '/admin/hizli-ekle'
            : role === 'supplier'
            ? '/panel/uretici'
            : '/panel/musteri';

        return NextResponse.redirect(`${origin}${destination}`);
      }
    }
  }

  return NextResponse.redirect(`${origin}/giris?error=dogrulama`);
}
