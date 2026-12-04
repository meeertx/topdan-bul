import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  Compass,
  FilePlus2,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { CompanyCard } from '@/components/company/CompanyCard';
import { MerterMapLazy } from '@/components/map/MerterMapLazy';
import { EmptyState } from '@/components/shared/EmptyState';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { getCachedAuthUser } from '@/lib/supabase/auth-cache';
import {
  getMockFavoriteIds,
  getMockSessionProfile,
} from '@/lib/mock-auth';
import { MOCK_COMPANIES } from '@/lib/mock-data';
import { BRAND, ISTANBUL_DISTRICTS } from '@/lib/constants';
import { getAppUrl } from '@/lib/utils';
import type { CompanyWithSpecialties } from '@/types/database';

export const dynamic = 'force-dynamic';

interface BolgePageProps {
  params: { slug: string };
}

function getDistrictBySlug(slug: string) {
  return ISTANBUL_DISTRICTS.find(
    (d) => d.slug === slug.toLocaleLowerCase('tr-TR')
  );
}

export async function generateMetadata({
  params,
}: BolgePageProps): Promise<Metadata> {
  const district = getDistrictBySlug(params.slug);
  if (!district) {
    return { title: 'Bölge Bulunamadı' };
  }

  const canonicalPath = `/bolge/${district.slug}`;
  return {
    title: district.seoTitle,
    description: district.seoDescription,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${district.seoTitle} | ${BRAND.name}`,
      description: district.seoDescription,
      url: `${getAppUrl()}${canonicalPath}`,
      type: 'website',
      locale: 'tr_TR',
    },
  };
}

export default async function BolgePage({ params }: BolgePageProps) {
  const district = getDistrictBySlug(params.slug);
  if (!district) {
    notFound();
  }

  let companies: CompanyWithSpecialties[] = [];
  const favoriteIds = new Set<string>();
  let isAuthenticated = false;

  if (isSupabaseConfigured()) {
    try {
      const supabase = createServerSupabaseClient();
      const user = await getCachedAuthUser();
      isAuthenticated = Boolean(user);

      const [companiesRes, favRes] = await Promise.all([
        supabase
          .from('companies')
          .select('*, company_specialties(*)')
          .eq('district', district.name)
          .order('is_featured', { ascending: false })
          .order('is_verified', { ascending: false })
          .order('view_count', { ascending: false }),
        user
          ? supabase
              .from('favorites')
              .select('company_id')
              .eq('user_id', user.id)
          : Promise.resolve({ data: [] as Array<{ company_id: string }> }),
      ]);

      companies =
        (companiesRes.data as CompanyWithSpecialties[] | null) ?? [];
      for (const fav of favRes.data ?? []) {
        favoriteIds.add(fav.company_id);
      }
    } catch (err) {
      console.error('[BolgePage] Veri çekme hatası:', err);
    }
  } else {
    const mockUser = getMockSessionProfile();
    isAuthenticated = Boolean(mockUser);
    if (mockUser) {
      for (const id of getMockFavoriteIds()) favoriteIds.add(id);
    }
    companies = MOCK_COMPANIES.filter((c) => c.district === district.name);
  }

  const appUrl = getAppUrl();
  const pageUrl = `${appUrl}/bolge/${district.slug}`;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: appUrl },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Üreticileri Keşfet',
        item: `${appUrl}/kesfet`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: `${district.name} Tekstil Üreticileri`,
        item: pageUrl,
      },
    ],
  };

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: district.seoTitle,
    description: district.seoDescription,
    url: pageUrl,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: companies.length,
      itemListElement: companies.map((c, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${appUrl}/firma/${c.slug}`,
        name: c.name,
      })),
    },
  };

  const otherDistricts = ISTANBUL_DISTRICTS.filter(
    (d) => d.slug !== district.slug
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-10">
      <JsonLd data={breadcrumbSchema} />
      <JsonLd data={collectionSchema} />

      {/* Bölge Hero Başlık */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#1D4ED8] p-6 sm:p-10 text-white shadow-card">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-blue-200/80"
        >
          <Link href="/" className="hover:text-white">
            Ana Sayfa
          </Link>
          <span>/</span>
          <Link href="/kesfet" className="hover:text-white">
            Üreticileri Keşfet
          </Link>
          <span>/</span>
          <span className="font-semibold text-white">{district.name}</span>
        </nav>

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <span className="inline-flex max-w-full items-start gap-1.5 rounded-2xl sm:rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold text-sky-200 leading-snug">
              <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span>
                {district.name}, İstanbul • {district.highlight}
              </span>
            </span>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold leading-tight">
              {district.seoTitle}
            </h1>
            <p className="text-sm sm:text-base text-blue-100/90 leading-relaxed">
              {district.seoDescription}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href={`/kesfet?district=${encodeURIComponent(district.name)}`}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-brand-corporate hover:bg-blue-50"
            >
              <Compass className="h-4 w-4" />
              Detaylı Filtrele
            </Link>
            <Link
              href="/talep-olustur"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-white/20"
            >
              <FilePlus2 className="h-4 w-4" />
              Ücretsiz Talep Aç
            </Link>
          </div>
        </div>
      </section>

      {/* Bölgedeki Firmalar */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-brand-navy">
              {district.name} Bölgesindeki Kayıtlı Tedarikçiler ({companies.length})
            </h2>
            <p className="text-sm text-slate-500">
              Minimum sipariş adedi (MOQ) ve termin bilgilerini inceleyip tek
              tıkla WhatsApp üzerinden iletişime geçin.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-corporate">
            <ShieldCheck className="h-4 w-4 text-brand-primary" />
            %0 Komisyon — Doğrudan İletişim
          </span>
        </div>

        {companies.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {companies.map((company, idx) => (
              <CompanyCard
                key={company.id}
                company={company}
                isFavorited={favoriteIds.has(company.id)}
                isAuthenticated={isAuthenticated}
                priority={idx < 3}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title={`${district.name} Bölgesinde Henüz Kayıtlı Vitrin Yok`}
            description={`${district.name} ve çevresindeki tüm atölyelerden teklif almak için ücretsiz üretim talebi (RFQ) açabilir veya tüm İstanbul üreticilerini inceleyebilirsiniz.`}
            actionLabel="Ücretsiz Talep (RFQ) Aç"
            actionHref="/talep-olustur"
            secondaryActionLabel="Tüm İstanbul Üreticileri"
            secondaryActionHref="/kesfet"
          />
        )}
      </section>

      {/* Harita + Bölge Rehberi (Zengin Yerel SEO İçeriği) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {companies.length > 0 && (
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-3">
            <h2 className="font-display text-lg font-bold text-brand-navy">
              {district.name} Tekstil Haritası
            </h2>
            <MerterMapLazy companies={companies} heightClass="h-[280px] sm:h-[360px]" />
          </div>
        )}

        <div
          className={
            companies.length > 0
              ? 'lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4'
              : 'lg:col-span-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4'
          }
        >
          <h2 className="font-display text-lg font-bold text-brand-navy">
            {district.name} Tekstil &amp; Toptan Rehberi
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            {district.seoGuide}
          </p>
          <div className="pt-2 border-t border-slate-100">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Diğer İstanbul Tekstil Merkezleri
            </p>
            <div className="flex flex-wrap gap-2">
              {otherDistricts.map((d) => (
                <Link
                  key={d.slug}
                  href={`/bolge/${d.slug}`}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-brand-bg px-3 py-1.5 text-xs font-semibold text-brand-navy hover:border-brand-primary hover:bg-brand-soft hover:text-brand-primary transition-colors"
                >
                  <span>{d.name}</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
