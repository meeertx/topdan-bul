import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { MOCK_AUTH_COOKIE } from '@/lib/mock-data';
import type { Database } from '@/types/database';

const PROTECTED_PREFIXES = ['/panel', '/talep-olustur', '/admin'];
const AUTH_ROUTES = ['/giris', '/kayit'];

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Supabase henüz bağlı değilken Mock demo hesaplarıyla (Müşteri / Üretici / Kurucu) tam oturum ve rol koruması
  if (!supabaseUrl || !supabaseAnonKey) {
    const pathname = request.nextUrl.pathname;
    const mockRole = request.cookies.get(MOCK_AUTH_COOKIE)?.value;
    const isMockLoggedIn =
      mockRole === 'buyer' || mockRole === 'supplier' || mockRole === 'admin';
    const isAuthPage = AUTH_ROUTES.some((route) => pathname.startsWith(route));
    const isProtected = PROTECTED_PREFIXES.some((prefix) =>
      pathname.startsWith(prefix)
    );

    if (isProtected && !isMockLoggedIn) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = '/giris';
      redirectUrl.searchParams.set('next', pathname + request.nextUrl.search);
      return NextResponse.redirect(redirectUrl);
    }

    if (isMockLoggedIn && isAuthPage) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname =
        mockRole === 'admin'
          ? '/admin/hizli-ekle'
          : mockRole === 'supplier'
          ? '/panel/uretici'
          : '/panel/musteri';
      redirectUrl.search = '';
      return NextResponse.redirect(redirectUrl);
    }

    if (pathname.startsWith('/admin') && mockRole !== 'admin') {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname =
        mockRole === 'supplier' ? '/panel/uretici' : '/panel/musteri';
      return NextResponse.redirect(redirectUrl);
    }

    if (
      mockRole === 'buyer' &&
      (pathname.startsWith('/panel/uretici') ||
        pathname.startsWith('/panel/firmam') ||
        pathname.startsWith('/panel/tekliflerim'))
    ) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = '/panel/musteri';
      return NextResponse.redirect(redirectUrl);
    }

    if (
      mockRole === 'supplier' &&
      (pathname.startsWith('/panel/musteri') ||
        pathname.startsWith('/panel/taleplerim'))
    ) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = '/panel/uretici';
      return NextResponse.redirect(redirectUrl);
    }

    return response;
  }

  const pathname = request.nextUrl.pathname;
  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );
  const isAuthPage = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  // Hızlı yol (Fast-Path): Oturum çerezi hiç yoksa gereksiz Supabase Auth ağ çağrısı yapma
  const hasSupabaseSessionCookie = request.cookies
    .getAll()
    .some((cookie) => cookie.name.startsWith('sb-'));

  if (!hasSupabaseSessionCookie) {
    if (isProtected) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = '/giris';
      redirectUrl.searchParams.set('next', pathname + request.nextUrl.search);
      return NextResponse.redirect(redirectUrl);
    }
    return response;
  }

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(
        cookiesToSet: Array<{
          name: string;
          value: string;
          options: CookieOptions;
        }>
      ) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({
          request: {
            headers: request.headers,
          },
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isProtected && !user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = '/giris';
    redirectUrl.searchParams.set('next', pathname + request.nextUrl.search);
    return NextResponse.redirect(redirectUrl);
  }

  if (
    user &&
    (pathname.startsWith('/admin') ||
      pathname.startsWith('/panel/uretici') ||
      pathname.startsWith('/panel/firmam') ||
      pathname.startsWith('/panel/musteri') ||
      pathname.startsWith('/panel/taleplerim') ||
      pathname.startsWith('/panel/tekliflerim') ||
      isAuthPage)
  ) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    const role = profile?.role ?? 'buyer';

    if (pathname.startsWith('/admin') && role !== 'admin') {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname =
        role === 'supplier' ? '/panel/uretici' : '/panel/musteri';
      return NextResponse.redirect(redirectUrl);
    }

    if (
      (pathname.startsWith('/panel/uretici') ||
        pathname.startsWith('/panel/firmam') ||
        pathname.startsWith('/panel/tekliflerim')) &&
      role === 'buyer'
    ) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = '/panel/musteri';
      return NextResponse.redirect(redirectUrl);
    }

    if (
      (pathname.startsWith('/panel/musteri') ||
        pathname.startsWith('/panel/taleplerim')) &&
      role === 'supplier'
    ) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = '/panel/uretici';
      return NextResponse.redirect(redirectUrl);
    }

    if (isAuthPage) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname =
        role === 'admin'
          ? '/admin/hizli-ekle'
          : role === 'supplier'
          ? '/panel/uretici'
          : '/panel/musteri';
      redirectUrl.search = '';
      return NextResponse.redirect(redirectUrl);
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
