import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Compass,
  FilePlus2,
  Heart,
  Save,
  Send,
  User as UserIcon,
} from 'lucide-react';
import { updateProfileAction } from '@/actions/auth.actions';
import { DeleteAccountSection } from '@/components/shared/DeleteAccountSection';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import {
  getCachedAuthUser,
  getCachedProfile,
} from '@/lib/supabase/auth-cache';
import {
  getMockFavoriteIds,
  getMockSessionProfile,
} from '@/lib/mock-auth';
import { MOCK_BUYER_OFFERS, MOCK_RFQS } from '@/lib/mock-data';
import { formatNumber, formatRelativeDate, formatTRY } from '@/lib/utils';
import type { Company, Profile, RfqOffer } from '@/types/database';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Müşteri & Marka Paneli',
};

interface MusteriDashboardProps {
  searchParams?: {
    profileStatus?: string;
    profileMsg?: string;
  };
}

interface IncomingOfferPreview extends RfqOffer {
  company: Pick<Company, 'name' | 'slug' | 'district'> | null;
}

export default async function MusteriPanelPage({
  searchParams,
}: MusteriDashboardProps) {
  let profile: Profile | null = null;
  let myRfqsCount = 0;
  let incomingOffersCount = 0;
  let acceptedOffersCount = 0;
  let favoritesCount = 0;
  let recentIncomingOffers: IncomingOfferPreview[] = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = createServerSupabaseClient();
      const [user, cachedProfile] = await Promise.all([
        getCachedAuthUser(),
        getCachedProfile(),
      ]);
      profile = cachedProfile;

      if (user) {
        const [rfqsRes, favRes] = await Promise.all([
          supabase.from('rfq_requests').select('id').eq('buyer_id', user.id),
          supabase
            .from('favorites')
            .select('id', { count: 'exact', head: true })
            .eq('user_id', user.id),
        ]);

        const myRfqIds = (rfqsRes.data ?? []).map((r) => r.id);
        myRfqsCount = myRfqIds.length;
        favoritesCount = favRes.count ?? 0;

        if (myRfqIds.length > 0) {
          const { data: incomingData } = await supabase
            .from('rfq_offers')
            .select('*, company:companies(name, slug, district)')
            .in('request_id', myRfqIds)
            .order('created_at', { ascending: false })
            .limit(20);

          const incomingList =
            (incomingData as unknown as IncomingOfferPreview[] | null) ?? [];
          incomingOffersCount = incomingList.length;
          acceptedOffersCount = incomingList.filter(
            (o) => o.status === 'accepted'
          ).length;
          recentIncomingOffers = incomingList.slice(0, 5);
        }
      }
    } catch (err) {
      console.error('[MusteriPanelPage] Hata:', err);
    }
  } else {
    profile = getMockSessionProfile();
    myRfqsCount = MOCK_RFQS.length;
    const allMockOffers = Object.values(MOCK_BUYER_OFFERS).flat();
    incomingOffersCount = allMockOffers.length;
    acceptedOffersCount = allMockOffers.filter(
      (o) => o.status === 'accepted'
    ).length;
    favoritesCount = getMockFavoriteIds().size;
    recentIncomingOffers = allMockOffers.map((o) => ({
      ...o,
      company: o.company
        ? {
            name: o.company.name,
            slug: o.company.slug,
            district: o.company.district,
          }
        : null,
    }));
  }

  return (
    <div className="space-y-6">
      {/* Karşılama */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center rounded-full bg-brand-soft border border-brand-soft-border px-2.5 py-0.5 text-[11px] font-bold text-brand-corporate mb-1.5">
            Marka / Müşteri Dashboard
          </span>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-brand-navy">
            Hoş Geldiniz, {profile?.full_name ?? 'Marka Sahibi'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Açtığınız üretim taleplerini, atölyelerden gelen fiyat tekliflerini
            ve favori tedarikçilerinizi buradan yönetin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link href="/talep-olustur" className="btn-primary text-xs sm:text-sm">
            <FilePlus2 className="h-4 w-4" />
            Yeni Talep Aç
          </Link>
          <Link href="/kesfet" className="btn-secondary text-xs sm:text-sm">
            <Compass className="h-4 w-4 text-brand-primary" />
            Üretici Keşfet
          </Link>
        </div>
      </div>

      {/* KPI Kartları */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Açtığım Talepler
            </span>
            <ClipboardList className="h-4 w-4 text-brand-primary" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-brand-navy">
            {formatNumber(myRfqsCount)}
          </p>
          <Link
            href="/panel/taleplerim"
            className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-brand-primary hover:underline"
          >
            Talepleri yönet <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Gelen Teklifler
            </span>
            <Send className="h-4 w-4 text-brand-corporate" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-brand-navy">
            {formatNumber(incomingOffersCount)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Üreticilerden gelen fiyatlar
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Kabul Edilenler
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-brand-navy">
            {formatNumber(acceptedOffersCount)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Onaylanan üretici teklifleri
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Favori Üreticilerim
            </span>
            <Heart className="h-4 w-4 text-red-500" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-brand-navy">
            {formatNumber(favoritesCount)}
          </p>
          <Link
            href="/panel/favoriler"
            className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-brand-primary hover:underline"
          >
            Favorilere git <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Hızlı İşlemler + Son Gelen Teklifler */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-brand-navy mb-2">
              Üretim &amp; Tedarik Sürecinizi Hızlandırın
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed">
              Tek tek atölye aramak yerine kumaş, adet ve termin beklentinizle
              ücretsiz üretim talebi (RFQ) açın; Merter ve İstanbul’daki onaylı
              üreticiler size doğrudan teklif göndersin.
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-2.5">
            <Link href="/talep-olustur" className="btn-primary text-xs">
              <FilePlus2 className="h-4 w-4" />
              Ücretsiz Talep Aç
            </Link>
            <Link href="/kesfet?view=map" className="btn-secondary text-xs">
              <Compass className="h-4 w-4 text-brand-primary" />
              Merter Haritasında Ara
            </Link>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-base font-bold text-brand-navy">
              Son Gelen Üretici Teklifleri
            </h2>
            <Link
              href="/panel/taleplerim"
              className="text-xs font-bold text-brand-primary hover:underline"
            >
              Tümünü Gör
            </Link>
          </div>

          {recentIncomingOffers.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {recentIncomingOffers.map((offer) => (
                <li
                  key={offer.id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-brand-navy truncate text-xs sm:text-sm">
                      {offer.company?.name ?? 'Üretici Firma'}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {offer.company?.district ?? 'İstanbul'} •{' '}
                      {offer.estimated_days} gün termin •{' '}
                      {formatRelativeDate(offer.created_at)}
                    </p>
                  </div>
                  <span className="font-display text-sm font-extrabold text-brand-corporate shrink-0">
                    {formatTRY(offer.estimated_unit_price)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl bg-brand-bg border border-dashed border-slate-200 p-6 text-center">
              <ClipboardList className="mx-auto h-7 w-7 text-slate-300" />
              <p className="mt-2 text-xs sm:text-sm text-slate-500">
                Açtığınız üretim taleplerine atölyelerden fiyat ve termin
                teklifi geldiğinde burada listelenir.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Hesap & Marka Bilgilerim */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <h2 className="font-display text-base font-bold text-brand-navy flex items-center gap-2">
            <UserIcon className="h-4 w-4 text-brand-primary" />
            Hesap &amp; Marka Bilgilerim
          </h2>
          {searchParams?.profileStatus === 'ok' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Profil güncellendi
            </span>
          )}
        </div>

        {searchParams?.profileStatus === 'err' && searchParams.profileMsg && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {searchParams.profileMsg}
          </div>
        )}

        <form
          action={async (formData: FormData) => {
            'use server';
            const res = await updateProfileAction({
              full_name: String(formData.get('full_name') ?? ''),
              phone: String(formData.get('phone') ?? '') || null,
              company_name: String(formData.get('company_name') ?? '') || null,
            });
            if (res.success) {
              redirect('/panel/musteri?profileStatus=ok');
            }
            redirect(
              `/panel/musteri?profileStatus=err&profileMsg=${encodeURIComponent(
                res.message
              )}`
            );
          }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-end"
        >
          <div>
            <label htmlFor="buyer-fullname" className="b2b-label">
              Ad Soyad *
            </label>
            <input
              id="buyer-fullname"
              name="full_name"
              type="text"
              required
              defaultValue={profile?.full_name ?? ''}
              placeholder="Ad Soyad"
              className="b2b-input"
            />
          </div>

          <div>
            <label htmlFor="buyer-company" className="b2b-label">
              Marka / Butik Adı
            </label>
            <input
              id="buyer-company"
              name="company_name"
              type="text"
              defaultValue={profile?.company_name ?? ''}
              placeholder="Örn: Nordic Streetwear"
              className="b2b-input"
            />
          </div>

          <div>
            <label htmlFor="buyer-phone" className="b2b-label">
              Telefon / WhatsApp
            </label>
            <input
              id="buyer-phone"
              name="phone"
              type="tel"
              defaultValue={profile?.phone ?? ''}
              placeholder="0532 123 45 67"
              className="b2b-input"
            />
          </div>

          <div className="sm:col-span-3 flex justify-end">
            <button type="submit" className="btn-primary text-xs sm:text-sm">
              <Save className="h-4 w-4" />
              Bilgilerimi Güncelle
            </button>
          </div>
        </form>
      </section>

      <DeleteAccountSection />
    </div>
  );
}
