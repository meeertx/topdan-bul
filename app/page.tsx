import * as React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardList,
  Compass,
  FilePlus2,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
} from 'lucide-react';
import { HeroSearch } from '@/components/home/HeroSearch';
import { CategoryGrid } from '@/components/home/CategoryGrid';
import { CompanyCard } from '@/components/company/CompanyCard';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { getCachedAuthUser } from '@/lib/supabase/auth-cache';
import {
  getMockFavoriteIds,
  getMockSessionProfile,
} from '@/lib/mock-auth';
import { MOCK_COMPANIES, MOCK_RFQS } from '@/lib/mock-data';
import { REQUEST_TYPE_LABEL_MAP } from '@/lib/constants';
import { formatNumber, formatRelativeDate, formatTRY } from '@/lib/utils';
import type { CompanyWithSpecialties, RfqRequest } from '@/types/database';

export const dynamic = 'force-dynamic';

interface HomeData {
  companies: CompanyWithSpecialties[];
  recentRfqs: RfqRequest[];
  favoriteIds: Set<string>;
  isAuthenticated: boolean;
  totalCompanies: number;
  totalOpenRfqs: number;
}

async function getHomeData(): Promise<HomeData> {
  if (!isSupabaseConfigured()) {
    const mockUser = getMockSessionProfile();
    return {
      companies: MOCK_COMPANIES,
      recentRfqs: MOCK_RFQS,
      favoriteIds: mockUser ? getMockFavoriteIds() : new Set(),
      isAuthenticated: Boolean(mockUser),
      totalCompanies: MOCK_COMPANIES.length,
      totalOpenRfqs: MOCK_RFQS.length,
    };
  }

  try {
    const supabase = createServerSupabaseClient();
    const user = await getCachedAuthUser();

    const [companiesRes, rfqsRes, favRes, companiesCountRes, rfqsCountRes] =
      await Promise.all([
        supabase
          .from('companies')
          .select('*, company_specialties(*)')
          .order('is_featured', { ascending: false })
          .order('is_verified', { ascending: false })
          .order('view_count', { ascending: false })
          .limit(6),
        supabase
          .from('rfq_requests')
          .select('*')
          .eq('status', 'open')
          .order('created_at', { ascending: false })
          .limit(4),
        user
          ? supabase
              .from('favorites')
              .select('company_id')
              .eq('user_id', user.id)
          : Promise.resolve({ data: [] as Array<{ company_id: string }> }),
        supabase
          .from('companies')
          .select('id', { count: 'exact', head: true }),
        supabase
          .from('rfq_requests')
          .select('id', { count: 'exact', head: true })
          .eq('status', 'open'),
      ]);

    const favoriteIds = new Set<string>(
      (favRes.data ?? []).map((item) => item.company_id)
    );

    return {
      companies: (companiesRes.data as CompanyWithSpecialties[] | null) ?? [],
      recentRfqs: (rfqsRes.data as RfqRequest[] | null) ?? [],
      favoriteIds,
      isAuthenticated: Boolean(user),
      totalCompanies: companiesCountRes.count ?? 0,
      totalOpenRfqs: rfqsCountRes.count ?? 0,
    };
  } catch (err) {
    console.error('[HomePage] Veri çekme hatası:', err);
    return {
      companies: [],
      recentRfqs: [],
      favoriteIds: new Set(),
      isAuthenticated: false,
      totalCompanies: 0,
      totalOpenRfqs: 0,
    };
  }
}

export default async function HomePage() {
  const {
    companies,
    recentRfqs,
    favoriteIds,
    isAuthenticated,
    totalCompanies,
    totalOpenRfqs,
  } = await getHomeData();

  return (
    <div className="flex flex-col">
      {/* ====================================================================
          HERO BÖLÜMÜ (Derin Gece Laciverti -> Kurumsal Mavi B2B Gradient)
      ==================================================================== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#1D4ED8] text-white">
        {/* Hafif geometrik ızgara arka planı */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              Üreticiyi Bul,{' '}
              <span className="text-sky-300">Doğrudan Bağlan.</span>
            </h1>

            <p className="mt-4 text-base sm:text-lg leading-relaxed text-blue-100/90 max-w-2xl mx-auto">
              Merter, Güngören, Zeytinburnu, Laleli ve Osmanbey’deki fason dikim
              atölyelerini, hazır giyim toptancılarını ve kumaş tedarikçilerini
              komisyonsuz keşfedin.
            </p>
          </div>

          <div className="mt-8">
            <HeroSearch />
          </div>

          {/* Sade Kurumsal Güven Şeridi */}
          <div className="mt-9 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-white/15 pt-6 text-xs sm:text-sm font-medium text-blue-100/90 max-w-4xl mx-auto">
            {totalCompanies > 0 ? (
              <span className="inline-flex items-center gap-2">
                <Building2 className="h-4 w-4 text-sky-300" />
                <span>
                  <strong className="text-white">{formatNumber(totalCompanies)}</strong>{' '}
                  Kayıtlı Üretici &amp; Toptancı
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-sky-300" />
                <span>İstanbul Tekstil Merkezleri</span>
              </span>
            )}

            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-sky-300" />
              <span>%0 Komisyon — Doğrudan İletişim</span>
            </span>

            {totalOpenRfqs > 0 ? (
              <span className="inline-flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-sky-300" />
                <span>
                  <strong className="text-white">{formatNumber(totalOpenRfqs)}</strong>{' '}
                  Aktif Üretim Talebi
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <Package className="h-4 w-4 text-sky-300" />
                <span>Düşük MOQ (50 Adet Altı) Filtresi</span>
              </span>
            )}

            <span className="inline-flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-emerald-300" />
              <span>Tek Tıkla WhatsApp Bağlantısı</span>
            </span>
          </div>
        </div>
      </section>

      {/* ====================================================================
          KATEGORİLER
      ==================================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
              Tekstil Kategorileri
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-brand-navy">
              Hangi Ürün Grubunda Üretim Arıyorsunuz?
            </h2>
          </div>
          <Link
            href="/kesfet"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-bold text-brand-primary hover:text-brand-primary-hover"
          >
            Tüm Üreticileri Gör
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <CategoryGrid />
      </section>

      {/* ====================================================================
          ONAYLI & ÖNE ÇIKAN ÜRETİCİLER
      ==================================================================== */}
      <section className="bg-white border-y border-slate-200/80 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                <BadgeCheck className="h-4 w-4" />
                Onaylı Tedarikçi Vitrini
              </div>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-brand-navy">
                Merter ve İstanbul’un Öne Çıkan Üreticileri
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/kesfet?view=map"
                className="btn-secondary text-xs sm:text-sm"
              >
                <MapPin className="h-4 w-4 text-brand-primary" />
                Haritada Gör
              </Link>
              <Link href="/kesfet" className="btn-primary text-xs sm:text-sm">
                <Compass className="h-4 w-4" />
                Keşfet
              </Link>
            </div>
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
            <div className="rounded-2xl border border-dashed border-slate-300 bg-brand-bg p-10 text-center">
              <Building2 className="mx-auto h-10 w-10 text-brand-primary/70" />
              <h3 className="mt-3 font-display text-lg font-bold text-brand-navy">
                Atölyenizi veya Toptan Mağazanızı Vitrinde Sergileyin
              </h3>
              <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
                İstanbul tekstil ekosistemindeki onaylı üretici vitrinimiz
                büyüyor. Firmanızı ücretsiz ekleyerek yeni markalarla doğrudan
                buluşun.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link href="/kayit" className="btn-primary">
                  Üretici Olarak Katıl
                </Link>
                <Link href="/kesfet" className="btn-secondary">
                  Rehberi İncele
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          SON AÇIK ÜRETİM TALEPLERİ (RFQ PAZARI)
      ==================================================================== */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
              Canlı Talep Pazarı (RFQ)
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-brand-navy">
              Son Açılan Üretim & Tedarik Talepleri
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link href="/talepler" className="btn-secondary text-xs sm:text-sm">
              Tüm Talepler
            </Link>
            <Link
              href="/talep-olustur"
              className="btn-primary text-xs sm:text-sm"
            >
              <FilePlus2 className="h-4 w-4" />
              Yeni Talep Aç
            </Link>
          </div>
        </div>

        {recentRfqs.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {recentRfqs.map((rfq) => (
              <Link
                key={rfq.id}
                href={`/talepler/${rfq.id}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition-all hover:border-brand-primary hover:shadow-card-hover"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-brand-soft border border-brand-soft-border px-2.5 py-0.5 text-[11px] font-bold text-brand-corporate">
                        {REQUEST_TYPE_LABEL_MAP[rfq.request_type]}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {rfq.main_category}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">
                      {formatRelativeDate(rfq.created_at)}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-base sm:text-lg font-bold text-brand-navy group-hover:text-brand-primary transition-colors line-clamp-2">
                    {rfq.title}
                  </h3>

                  {rfq.fabric_specs && (
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-500 line-clamp-2">
                      {rfq.fabric_specs}
                    </p>
                  )}
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                    <span className="inline-flex items-center gap-1 font-bold text-brand-navy">
                      <Package className="h-3.5 w-3.5 text-brand-primary" />
                      {formatNumber(rfq.quantity)} Adet/Kg
                    </span>
                    <span className="font-semibold text-brand-corporate">
                      Hedef: {formatTRY(rfq.target_unit_price)}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 font-bold text-brand-primary group-hover:translate-x-0.5 transition-transform">
                    Teklif Ver
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <ClipboardList className="mx-auto h-10 w-10 text-brand-primary/70" />
            <h3 className="mt-3 font-display text-lg font-bold text-brand-navy">
              İlk Üretim Talebini Siz Oluşturun
            </h3>
            <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
              İhtiyacınız olan kumaş, adet ve termin bilgilerini girin; uzman
              üreticilerden karşılaştırmalı teklifler alın.
            </p>
            <div className="mt-5">
              <Link href="/talep-olustur" className="btn-primary">
                Ücretsiz Talep Aç
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* ====================================================================
          NASIL ÇALIŞIR? (3 ADIMDA B2B EŞLEŞME)
      ==================================================================== */}
      <section className="bg-brand-soft/60 border-t border-brand-soft-border py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
              Nasıl Çalışır?
            </span>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-brand-navy">
              3 Adımda Güvenilir Tekstil Üreticine Ulaşın
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Merter sokaklarında günlerce atölye aramadan, şeffaf MOQ ve uzmanlık
              filtreleriyle işinizi hızlandırın.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-primary text-white font-display text-lg font-extrabold">
                01
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-brand-navy">
                Filtrele veya Talep (RFQ) Aç
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Kategori, maksimum MOQ (50 adet altı dahil) ve İstanbul tekstil
                semtine göre üreticileri filtreleyin ya da 2 dakikada ücretsiz
                üretim talebi yayınlayın.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-corporate text-white font-display text-lg font-extrabold">
                02
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-brand-navy">
                Fiyat ve Termin Tekliflerini Kıyasla
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Talebiniz ilgili kategorideki onaylı atölyelere otomatik iletilir.
                Gelen birim fiyat ve teslim süresi tekliflerini panelinizden
                karşılaştırın.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#16A34A] text-white">
                <MessageCircle className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-brand-navy">
                WhatsApp ile Doğrudan Bağlan
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Aracı veya komisyon olmadan, tek tıkla üreticinin WhatsApp
                hattına bağlanıp numune sürecini hemen başlatın.
              </p>
            </div>
          </div>

          {/* Alt Dual CTA Bandı */}
          <div className="mt-12 rounded-2xl bg-brand-navy p-5 sm:p-8 lg:p-10 text-white flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-sky-300 mb-2">
                <ShieldCheck className="h-4 w-4" />
                <span>Üretici ve Toptancılar İçin Ücretsiz Vitrin</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold">
                Atölyenizi veya Toptan Mağazanızı TopdanBul’a Ekleyin
              </h3>
              <p className="mt-2 text-sm text-slate-300">
                Yeni kurulan yerli ve yabancı giyim markalarından doğrudan
                üretim talepleri alın, yeni B2B iş fırsatlarına ulaşın.
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-xs text-blue-200">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-sky-400" />
                  Ücretsiz Firma Profili
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-sky-400" />
                  Anlık E-Posta Talep Bildirimi
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-sky-400" />
                  Doğrudan WhatsApp Müşterisi
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 shrink-0 w-full lg:w-auto">
              <Link
                href="/kayit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-3.5 text-sm font-bold text-white shadow-lg transition-colors hover:bg-brand-primary-hover"
              >
                Üretici Kaydı Oluştur
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/talep-olustur"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-600 bg-slate-800 px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-slate-700"
              >
                Talep Oluştur
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
