import * as React from 'react';
import type { Metadata, Viewport } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from 'sonner';
import { Navbar, type NavbarUser } from '@/components/layout/Navbar';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { Footer } from '@/components/layout/Footer';
import { TopProgressBar } from '@/components/shared/TopProgressBar';
import { CookieConsentBanner } from '@/components/shared/CookieConsentBanner';
import { JsonLd } from '@/components/seo/JsonLd';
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
  alternates: {
    canonical: '/',
  },
  keywords: [
    'Merter fason atölye',
    'İstanbul tekstil üreticisi',
    'hazır giyim toptan Merter',
    'düşük adetli fason dikim',
    'Zeytinburnu kumaş tedarik',
    'Osmanbey toptan',
    'Güngören tekstil',
    'Laleli toptan giyim',
    'streetwear üretici',
    'TopdanBul',
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    url: getAppUrl(),
    siteName: BRAND.name,
    title: `${BRAND.name} — ${BRAND.slogan}`,
    description: BRAND.description,
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: `${BRAND.name} — İstanbul B2B Tekstil Üretici ve Toptancı Platformu`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${BRAND.name} — ${BRAND.slogan}`,
    description: BRAND.description,
    images: ['/og-image.png'],
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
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
  const appUrl = getAppUrl();

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BRAND.name,
    url: appUrl,
    logo: `${appUrl}/icon.svg`,
    email: BRAND.supportEmail,
    description: BRAND.description,
    areaServed: {
      '@type': 'City',
      name: 'İstanbul',
    },
  };

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: BRAND.name,
    url: appUrl,
    inLanguage: 'tr-TR',
    potentialAction: {
      '@type': 'SearchAction',
      target: `${appUrl}/kesfet?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <html
      lang="tr"
      className={`${inter.variable} ${plusJakartaSans.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-brand-bg font-sans text-brand-navy antialiased">
        <JsonLd data={organizationSchema} />
        <JsonLd data={websiteSchema} />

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

        <CookieConsentBanner />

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
