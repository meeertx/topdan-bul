import * as React from 'react';
import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import { Navbar, type NavbarUser } from '@/components/layout/Navbar';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { Footer } from '@/components/layout/Footer';
import { TopProgressBar } from '@/components/shared/TopProgressBar';
import {
  getCachedAuthUser,
  getCachedProfile,
} from '@/lib/supabase/auth-cache';
import { isSupabaseConfigured } from '@/lib/supabase/server';
import { BRAND } from '@/lib/constants';
import { getAppUrl } from '@/lib/utils';
import './globals.css';

const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-plus-jakarta',
  weight: ['500', '600', '700', '800'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(getAppUrl()),
  title: {
    default: `${BRAND.name} — ${BRAND.slogan}`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.description,
  keywords: [
    'Merter fason atölye',
    'İstanbul tekstil üreticisi',
    'hazır giyim toptan Merter',
    'düşük adetli fason dikim',
    'Zeytinburnu kumaş tedarik',
    'Osmanbey toptan',
    'Güngören tekstil',
    'streetwear üretici',
    'TopdanBul',
  ],
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    url: getAppUrl(),
    siteName: BRAND.name,
    title: `${BRAND.name} — ${BRAND.slogan}`,
    description: BRAND.description,
  },
};

export const viewport: Viewport = {
  themeColor: '#1E3A8A',
  width: 'device-width',
  initialScale: 1,
};

async function getCurrentNavbarUser(): Promise<NavbarUser | null> {
  try {
    const profile = await getCachedProfile();
    if (profile) {
      return {
        id: profile.id,
        fullName: profile.full_name,
        email: profile.email,
        role: profile.role,
      };
    }

    if (!isSupabaseConfigured()) return null;

    const user = await getCachedAuthUser();
    if (!user) return null;

    return {
      id: user.id,
      fullName:
        typeof user.user_metadata?.full_name === 'string'
          ? user.user_metadata.full_name
          : user.email?.split('@')[0] ?? 'Kullanıcı',
      email: user.email ?? '',
      role: 'buyer',
    };
  } catch {
    return null;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentNavbarUser();

  return (
    <html
      lang="tr"
      className={`${inter.variable} ${plusJakartaSans.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-brand-bg font-sans text-brand-navy antialiased">
        <React.Suspense fallback={null}>
          <TopProgressBar />
        </React.Suspense>

        <Navbar user={user} />

        <main className="flex-1 pb-20 md:pb-0">{children}</main>

        <Footer />

        <MobileBottomNav
          isAuthenticated={Boolean(user)}
          userRole={user?.role ?? null}
        />

        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            duration: 4000,
            className: 'font-sans',
          }}
        />
      </body>
    </html>
  );
}
