import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  Clock,
  Eye,
  Factory,
  Instagram,
  Layers,
  MapPin,
  Package,
  ShieldCheck,
  Star,
  Tag,
} from 'lucide-react';
import {
  PhoneRevealButton,
  WhatsAppButton,
} from '@/components/company/WhatsAppButton';
import { FavoriteButton } from '@/components/company/FavoriteButton';
import { ClaimCompanyModal } from '@/components/company/ClaimCompanyModal';
import { ImageLightboxGallery } from '@/components/shared/ImageLightbox';
import { MerterMapLazy } from '@/components/map/MerterMapLazy';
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
import { COMPANY_TYPES, ISTANBUL_DISTRICTS } from '@/lib/constants';
import { formatNumber, formatTurkishPhoneTo90, getAppUrl } from '@/lib/utils';
import type { CompanyWithSpecialties } from '@/types/database';

export const dynamic = 'force-dynamic';

interface FirmaDetayProps {
  params: { slug: string };
}

const getCompanyBySlug = React.cache(
  async (slug: string): Promise<CompanyWithSpecialties | null> => {
    if (!isSupabaseConfigured()) {
      return MOCK_COMPANIES.find((c) => c.slug === slug) ?? null;
    }

    const supabase = createServerSupabaseClient();
    const { data } = await supabase
      .from('companies')
      .select('*, company_specialties(*)')
      .eq('slug', slug)
      .single();

    return (data as CompanyWithSpecialties | null) ?? null;
  }
);

export async function generateMetadata({
  params,
}: FirmaDetayProps): Promise<Metadata> {
  const company = await getCompanyBySlug(params.slug);
  if (!company) {
    return { title: 'Firma Bulunamadı' };
  }

  const typeLabel =
    COMPANY_TYPES.find((t) => t.value === company.company_type)?.label ??
    'Tekstil Üreticisi';

  const title = `${company.name} — ${company.district} ${typeLabel}`;
  const description =
    company.description?.slice(0, 155) ??
    `${company.district} bölgesinde minimum ${company.min_order_qty} adet ile çalışan ${company.name} firma profili, kapasite bilgileri ve doğrudan WhatsApp iletişimi.`;
  const canonicalPath = `/firma/${company.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title,
      description,
      url: `${getAppUrl()}${canonicalPath}`,
      type: 'website',
      locale: 'tr_TR',
      images: company.cover_image_url
        ? [{ url: company.cover_image_url, alt: company.name }]
        : [{ url: '/og-image.png', width: 1200, height: 630, alt: company.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [company.cover_image_url ?? '/og-image.png'],
    },
  };
}

export default async function FirmaDetayPage({ params }: FirmaDetayProps) {
  const company = await getCompanyBySlug(params.slug);

  if (!company) {
    notFound();
  }

  let isFavorited = false;
  let isAuthenticated = false;

  if (isSupabaseConfigured()) {
    try {
      const supabase = createServerSupabaseClient();
      const user = await getCachedAuthUser();
      isAuthenticated = Boolean(user);

      // Görüntülenme artışı ve favori sorgusunu paralel çalıştır
      const [, favRes] = await Promise.all([
        supabase.rpc('increment_company_view', {
          p_company_id: company.id,
        }),
        user
          ? supabase
              .from('favorites')
              .select('id')
              .eq('user_id', user.id)
              .eq('company_id', company.id)
              .maybeSingle()
          : Promise.resolve({ data: null }),
      ]);

      isFavorited = Boolean(favRes.data);
    } catch {
      // Hata durumunda sayfayı engelleme
    }
  } else {
    const mockUser = getMockSessionProfile();
    isAuthenticated = Boolean(mockUser);
    isFavorited = Boolean(mockUser) && getMockFavoriteIds().has(company.id);
  }

  const typeMeta = COMPANY_TYPES.find((t) => t.value === company.company_type);
  const allImages = Array.from(
    new Set(
      [company.cover_image_url, ...(company.gallery_urls ?? [])].filter(
        (url): url is string => Boolean(url)
      )
    )
  );

  const allFabrics = Array.from(
    new Set(company.company_specialties.flatMap((s) => s.fabric_types))
  );

  const appUrl = getAppUrl();
  const companyUrl = `${appUrl}/firma/${company.slug}`;
  const matchedDistrict = ISTANBUL_DISTRICTS.find(
    (d) => d.name === company.district
  );

  const localBusinessSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: company.name,
    url: companyUrl,
    description:
      company.description ||
      `${company.district} bölgesinde faaliyet gösteren ${typeMeta?.label ?? 'tekstil üreticisi'}.`,
    image: allImages.length > 0 ? allImages : [`${appUrl}/og-image.png`],
    telephone: `+${formatTurkishPhoneTo90(company.phone_number ?? company.whatsapp_number)}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: company.full_address ?? company.neighborhood ?? company.district,
      addressLocality: company.district,
      addressRegion: 'İstanbul',
      addressCountry: 'TR',
    },
    ...(company.latitude && company.longitude
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: company.latitude,
            longitude: company.longitude,
          },
        }
      : {}),
    ...(company.instagram_handle
      ? { sameAs: [`https://instagram.com/${company.instagram_handle}`] }
      : {}),
  };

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
      ...(matchedDistrict
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: `${matchedDistrict.name} Üreticileri`,
              item: `${appUrl}/bolge/${matchedDistrict.slug}`,
            },
            {
              '@type': 'ListItem',
              position: 4,
              name: company.name,
              item: companyUrl,
            },
          ]
        : [
            {
              '@type': 'ListItem',
              position: 3,
              name: company.name,
              item: companyUrl,
            },
          ]),
    ],
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 pb-44 md:pb-14">
      <JsonLd data={localBusinessSchema} />
      <JsonLd data={breadcrumbSchema} />
      {/* Geri Dönüş Breadcrumb */}
      <div className="mb-5 flex items-center justify-between gap-4">
        <Link
          href="/kesfet"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Tüm Üreticilere Dön
        </Link>

        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <Eye className="h-3.5 w-3.5" />
          {formatNumber(company.view_count + 1)} görüntülenme
        </span>
      </div>

      {/* Üst Profil Başlık Kartı */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-card mb-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              {typeMeta && (
                <span className="rounded-lg bg-brand-soft border border-brand-soft-border px-3 py-1 text-xs font-bold text-brand-corporate">
                  {typeMeta.label}
                </span>
              )}
              {company.is_verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0284C7] px-3 py-1 text-xs font-bold text-white">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  TopdanBul Onaylı Firma
                </span>
              )}
              {company.is_featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-navy px-3 py-1 text-xs font-bold text-blue-100">
                  <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                  Öne Çıkan
                </span>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-brand-navy leading-tight">
              {company.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-semibold text-brand-corporate">
                <MapPin className="h-4 w-4 text-brand-primary" />
                {company.district}
                {company.neighborhood ? `, ${company.neighborhood}` : ''} —
                İstanbul
              </span>

              {company.instagram_handle && (
                <a
                  href={`https://instagram.com/${company.instagram_handle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-slate-600 hover:text-brand-primary transition-colors"
                >
                  <Instagram className="h-4 w-4 text-pink-600" />@
                  {company.instagram_handle}
                </a>
              )}
            </div>
          </div>

          {/* Masaüstü & Mobil Hızlı Aksiyonlar */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2.5 shrink-0 w-full lg:w-auto">
            <WhatsAppButton
              companyId={company.id}
              companyName={company.name}
              phoneNumber={company.whatsapp_number}
              label="WhatsApp ile İletişime Geç"
              size="md"
              className="col-span-2 w-full sm:w-auto"
            />
            {company.phone_number && (
              <PhoneRevealButton
                companyId={company.id}
                phoneNumber={company.phone_number}
                className="w-full sm:w-auto whitespace-nowrap px-2.5 sm:px-4 text-xs sm:text-sm"
              />
            )}
            <FavoriteButton
              companyId={company.id}
              initialFavorited={isFavorited}
              isAuthenticated={isAuthenticated}
              variant="button"
              className={
                company.phone_number
                  ? 'w-full sm:w-auto whitespace-nowrap px-2.5 sm:px-4 text-xs sm:text-sm'
                  : 'col-span-2 w-full sm:w-auto whitespace-nowrap px-2.5 sm:px-4 text-xs sm:text-sm'
              }
            />
          </div>
        </div>
      </div>

      {/* Ana 2 Sütunlu İçerik */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* SOL ANA SÜTUN (8 birim) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Fotoğraf Galerisi */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card">
            {allImages.length > 0 ? (
              <div className="space-y-3">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-slate-100">
                  <Image
                    src={allImages[0]}
                    alt={company.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 800px"
                    className="object-cover"
                  />
                </div>
                {allImages.length > 1 && (
                  <ImageLightboxGallery
                    images={allImages}
                    altPrefix={company.name}
                    aspectClass="aspect-[4/3]"
                    gridClass="grid-cols-2 sm:grid-cols-4"
                  />
                )}
              </div>
            ) : (
              <div className="flex aspect-[16/9] flex-col items-center justify-center rounded-xl bg-gradient-to-br from-brand-soft to-blue-100 p-4 text-center text-brand-corporate">
                <Building2 className="h-14 w-14 opacity-60" />
                <p className="mt-2 text-sm font-semibold">
                  {company.name} — {company.district}
                </p>
              </div>
            )}
          </section>

          {/* Firma Hakkında */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card">
            <h2 className="font-display text-lg font-bold text-brand-navy mb-3">
              Firma & Üretim Hakkında
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600 whitespace-pre-line">
              {company.description ||
                `${company.name}, İstanbul ${company.district} bölgesinde faaliyet gösteren tekstil üreticisidir. Detaylı üretim kapasitesi ve numune şartları için doğrudan WhatsApp üzerinden iletişime geçebilirsiniz.`}
            </p>
          </section>

          {/* Uzmanlık Kategorileri ve Kumaşlar */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-5">
            <h2 className="font-display text-lg font-bold text-brand-navy">
              Uzmanlık Alanları & Çalışılan Kumaşlar
            </h2>

            {company.company_specialties.length > 0 ? (
              <div className="space-y-4">
                {company.company_specialties.map((spec) => (
                  <div
                    key={spec.id}
                    className="rounded-xl border border-slate-100 bg-brand-bg p-4"
                  >
                    <div className="flex items-center gap-2 font-display text-sm font-bold text-brand-corporate mb-2.5">
                      <Tag className="h-4 w-4 text-brand-primary" />
                      <span>{spec.main_category}</span>
                    </div>

                    {spec.sub_tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {spec.sub_tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                Henüz uzmanlık etiketi eklenmemiş.
              </p>
            )}

            {allFabrics.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <h3 className="flex items-center gap-1.5 text-sm font-bold text-brand-navy mb-2.5">
                  <Layers className="h-4 w-4 text-brand-primary" />
                  Çalıştığı Kumaş Türleri
                </h3>
                <div className="flex flex-wrap gap-2">
                  {allFabrics.map((fabric) => (
                    <span
                      key={fabric}
                      className="rounded-full bg-brand-soft border border-brand-soft-border px-3 py-1 text-xs font-semibold text-brand-corporate"
                    >
                      {fabric}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Konum & İnteraktif Harita */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-brand-navy">
                  Atölye / Mağaza Konumu
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {company.full_address ||
                    `${company.district}${company.neighborhood ? `, ${company.neighborhood}` : ''}, İstanbul`}
                </p>
              </div>
            </div>

            <MerterMapLazy
              companies={[company]}
              heightClass="h-[260px] sm:h-[340px]"
              singleFocus
            />
          </section>

          {!company.owner_id && (
            <ClaimCompanyModal
              companyName={company.name}
              companySlug={company.slug}
              companyDistrict={company.district}
            />
          )}
        </div>

        {/* SAĞ BİLGİ SÜTUNU (4 birim) */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Kapasite & Üretim Tablosu */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card sticky top-20 space-y-5">
            <h2 className="font-display text-base font-bold text-brand-navy border-b border-slate-100 pb-3">
              Üretim & Sipariş Kapasitesi
            </h2>

            <dl className="divide-y divide-slate-100 text-sm">
              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="flex items-center gap-2 text-slate-500">
                  <Package className="h-4 w-4 shrink-0 text-brand-primary" />
                  Min. Sipariş (MOQ)
                </dt>
                <dd className="text-right font-bold text-brand-navy">
                  {formatNumber(company.min_order_qty)} Adet
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="flex items-center gap-2 text-slate-500">
                  <Factory className="h-4 w-4 shrink-0 text-brand-primary" />
                  Aylık Kapasite
                </dt>
                <dd className="text-right font-bold text-brand-navy">
                  {company.monthly_capacity
                    ? `${formatNumber(company.monthly_capacity)} Adet/Ay`
                    : 'Görüşülür'}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="flex items-center gap-2 text-slate-500">
                  <Clock className="h-4 w-4 shrink-0 text-brand-primary" />
                  Ortalama Termin
                </dt>
                <dd className="text-right font-bold text-brand-navy">
                  {company.lead_time_days} Gün
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3 py-3">
                <dt className="flex items-center gap-2 text-slate-500">
                  <MapPin className="h-4 w-4 shrink-0 text-brand-primary" />
                  Bölge
                </dt>
                <dd className="text-right font-bold text-brand-corporate">
                  {company.district}
                </dd>
              </div>
            </dl>

            <div className="space-y-2.5 pt-2">
              <WhatsAppButton
                companyId={company.id}
                companyName={company.name}
                phoneNumber={company.whatsapp_number}
                label="WhatsApp ile Hemen Teklif Al"
                size="lg"
                fullWidth
              />

              {company.phone_number && (
                <PhoneRevealButton
                  companyId={company.id}
                  phoneNumber={company.phone_number}
                  className="w-full"
                />
              )}

              <Link
                href="/talep-olustur"
                className="btn-secondary w-full text-center text-xs"
              >
                Toplu Teklif İçin RFQ Talebi Aç
              </Link>
            </div>

            <div className="rounded-xl bg-brand-soft/80 border border-brand-soft-border p-3.5 text-xs text-brand-corporate flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-brand-primary shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                TopdanBul üzerinden üreticilerle doğrudan iletişim kurarsınız.
                Sipariş ve numune süreçlerinde hiçbir komisyon alınmaz.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* MOBİL STICKY WHATSAPP BARI (Alt navigasyonun ortadaki + butonunun üstünde güvenli boşlukla) */}
      <div className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] left-3 right-3 z-30 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur-md px-3.5 py-2.5 shadow-xl md:hidden">
        <div className="flex items-center gap-2.5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-brand-navy">
              {company.name}
            </p>
            <p className="truncate text-[11px] text-slate-500">
              MOQ: {formatNumber(company.min_order_qty)} Adet •{' '}
              {company.lead_time_days} Gün Termin
            </p>
          </div>
          <WhatsAppButton
            companyId={company.id}
            companyName={company.name}
            phoneNumber={company.whatsapp_number}
            label="WhatsApp"
            size="sm"
            className="shrink-0 px-3.5 py-2"
          />
        </div>
      </div>
    </div>
  );
}
