import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ImageLightboxGallery } from '@/components/shared/ImageLightbox';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  Layers,
  Lock,
  Package,
  Tag,
  User as UserIcon,
} from 'lucide-react';
import {
  SubmitOfferForm,
  type SupplierCompanyOption,
} from '@/components/rfq/SubmitOfferForm';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { getCachedAuthUser } from '@/lib/supabase/auth-cache';
import { getMockSessionProfile } from '@/lib/mock-auth';
import { MOCK_COMPANIES, MOCK_RFQS } from '@/lib/mock-data';
import { REQUEST_TYPE_LABEL_MAP } from '@/lib/constants';
import { formatNumber, formatRelativeDate, formatTRY, getAppUrl } from '@/lib/utils';
import type { RfqOffer, RfqWithMeta } from '@/types/database';

export const dynamic = 'force-dynamic';

interface TalepDetayProps {
  params: { id: string };
}

const getRfqById = React.cache(async (id: string): Promise<RfqWithMeta | null> => {
  if (!isSupabaseConfigured()) {
    return MOCK_RFQS.find((r) => r.id === id) ?? null;
  }
  const supabase = createServerSupabaseClient();

  const { data } = await supabase
    .from('rfq_requests')
    .select('*')
    .eq('id', id)
    .single();

  if (!data) return null;

  const { data: buyerProfile } = await supabase
    .from('public_profiles')
    .select('id, full_name, company_name')
    .eq('id', data.buyer_id)
    .maybeSingle();

  return {
    ...data,
    buyer: buyerProfile
      ? {
          id: buyerProfile.id,
          full_name: buyerProfile.full_name,
          company_name: buyerProfile.company_name,
        }
      : null,
  };
});

export async function generateMetadata({
  params,
}: TalepDetayProps): Promise<Metadata> {
  const rfq = await getRfqById(params.id);
  if (!rfq) return { title: 'Talep Bulunamadı' };
  const title = `${rfq.title} — Üretim Talebi`;
  const description = `${rfq.main_category} kategorisinde ${rfq.quantity} adet/kg talep. ${rfq.fabric_specs ?? ''}`.trim();
  const canonicalPath = `/talepler/${rfq.id}`;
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
      type: 'article',
      locale: 'tr_TR',
    },
  };
}

export default async function TalepDetayPage({ params }: TalepDetayProps) {
  const rfq = await getRfqById(params.id);

  if (!rfq) {
    notFound();
  }

  let currentUserId: string | null = null;
  let supplierCompanies: SupplierCompanyOption[] = [];
  let existingOffer: RfqOffer | null = null;

  if (isSupabaseConfigured()) {
    try {
      const supabase = createServerSupabaseClient();
      const user = await getCachedAuthUser();
      currentUserId = user?.id ?? null;

      const [, compRes, offerRes] = await Promise.all([
        supabase.rpc('increment_rfq_view', { p_rfq_id: rfq.id }),
        user
          ? supabase
              .from('companies')
              .select('id, name, district')
              .eq('owner_id', user.id)
          : Promise.resolve({ data: [] as SupplierCompanyOption[] }),
        user
          ? supabase
              .from('rfq_offers')
              .select('*')
              .eq('request_id', rfq.id)
              .eq('supplier_id', user.id)
              .limit(1)
              .maybeSingle()
          : Promise.resolve({ data: null }),
      ]);

      supplierCompanies =
        (compRes.data as SupplierCompanyOption[] | null) ?? [];
      existingOffer = (offerRes.data as RfqOffer | null) ?? null;
    } catch (err) {
      console.error('[TalepDetayPage] Kullanıcı bilgisi hatası:', err);
    }
  } else {
    const mockUser = getMockSessionProfile();
    currentUserId = mockUser?.id ?? null;
    if (mockUser?.role === 'supplier') {
      supplierCompanies = [
        {
          id: MOCK_COMPANIES[0].id,
          name: MOCK_COMPANIES[0].name,
          district: MOCK_COMPANIES[0].district,
        },
      ];
    }
  }

  const isOwner = Boolean(currentUserId && currentUserId === rfq.buyer_id);
  const buyerDisplay =
    rfq.buyer?.company_name?.trim() || rfq.buyer?.full_name || 'Marka Sahibi';

  const appUrl = getAppUrl();
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: appUrl },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Açık Talepler',
        item: `${appUrl}/talepler`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: rfq.title,
        item: `${appUrl}/talepler/${rfq.id}`,
      },
    ],
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <JsonLd data={breadcrumbSchema} />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/talepler"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Tüm Açık Taleplere Dön
        </Link>

        <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
          <Eye className="h-3.5 w-3.5" />
          {formatNumber(rfq.view_count + 1)} görüntülenme
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* SOL: TALEP DETAYLARI */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={
                    rfq.status === 'open'
                      ? 'rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700'
                      : 'rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-bold text-slate-600'
                  }
                >
                  {rfq.status === 'open' ? 'Tekliflere Açık' : 'Talep Kapandı'}
                </span>
                <span className="rounded-full bg-brand-soft border border-brand-soft-border px-3 py-1 text-xs font-bold text-brand-corporate">
                  {REQUEST_TYPE_LABEL_MAP[rfq.request_type]}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  <Tag className="h-3 w-3" />
                  {rfq.main_category}
                </span>
              </div>

              <span className="text-xs font-medium text-slate-400">
                {formatRelativeDate(rfq.created_at)}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-navy leading-snug">
              {rfq.title}
            </h1>

            <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-500">
              <UserIcon className="h-4 w-4 text-brand-primary" />
              <span>Talep Sahibi: {buyerDisplay}</span>
            </div>

            {/* Metrik Kutuları */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-slate-200 bg-brand-bg p-3.5 min-w-0">
                <p className="text-[11px] font-semibold uppercase text-slate-500">
                  Talep Miktarı
                </p>
                <p className="mt-1 flex items-center gap-1.5 font-display text-base sm:text-lg font-extrabold text-brand-navy truncate">
                  <Package className="h-4 w-4 shrink-0 text-brand-primary" />
                  <span className="truncate">{formatNumber(rfq.quantity)} Adet/Kg</span>
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-brand-bg p-3.5 min-w-0">
                <p className="text-[11px] font-semibold uppercase text-slate-500">
                  Hedef Birim Fiyat
                </p>
                <p className="mt-1 font-display text-base sm:text-lg font-extrabold text-brand-corporate truncate">
                  {formatTRY(rfq.target_unit_price)}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1 rounded-xl border border-slate-200 bg-brand-bg p-3.5 min-w-0">
                <p className="text-[11px] font-semibold uppercase text-slate-500">
                  Termin Beklentisi
                </p>
                <p className="mt-1 flex items-center gap-1.5 font-display text-base font-bold text-brand-navy">
                  <Clock className="h-4 w-4 shrink-0 text-brand-primary" />
                  <span className="truncate">{rfq.deadline_text ?? 'Görüşülür'}</span>
                </p>
              </div>
            </div>

            {/* Kumaş Özellikleri */}
            {rfq.fabric_specs && (
              <div className="mt-6 rounded-xl border border-brand-soft-border bg-brand-soft/60 p-4">
                <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-corporate mb-1.5">
                  <Layers className="h-4 w-4 text-brand-primary" />
                  Kumaş & Teknik Özellikler
                </h2>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {rfq.fabric_specs}
                </p>
              </div>
            )}

            {/* Açıklama */}
            <div className="mt-6">
              <h2 className="font-display text-base font-bold text-brand-navy mb-2">
                Detaylı Açıklama
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600 whitespace-pre-line">
                {rfq.description}
              </p>
            </div>

            {/* Referans Görseller */}
            {rfq.reference_images.length > 0 && (
              <div className="mt-6 pt-5 border-t border-slate-100">
                <h2 className="font-display text-base font-bold text-brand-navy mb-3">
                  Referans Görseller
                </h2>
                <ImageLightboxGallery
                  images={rfq.reference_images}
                  altPrefix="Referans görsel"
                  aspectClass="aspect-square"
                  gridClass="grid-cols-2 sm:grid-cols-3"
                />
              </div>
            )}
          </div>
        </div>

        {/* SAĞ: TEKLİF GÖNDERME PANELİ */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20">
          {rfq.status !== 'open' ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-card space-y-3">
              <Lock className="mx-auto h-9 w-9 text-slate-400" />
              <h3 className="font-display text-lg font-bold text-brand-navy">
                Bu Talep Tekliflere Kapandı
              </h3>
              <p className="text-sm text-slate-500">
                Alıcı marka bu talep için yeni teklif alımını sonlandırdı. Diğer
                açık fırsatlara göz atabilirsiniz.
              </p>
              <Link href="/talepler" className="btn-primary inline-flex">
                Diğer Açık Talepler
              </Link>
            </div>
          ) : isOwner ? (
            <div className="rounded-2xl border border-blue-200 bg-brand-soft/60 p-6 shadow-card space-y-3">
              <h3 className="font-display text-lg font-bold text-brand-corporate">
                Bu Talep Size Ait
              </h3>
              <p className="text-sm text-slate-600">
                Talebinize gelen tüm üretici tekliflerini kontrol panelinizden
                karşılaştırabilir, kabul edebilir veya talebi kapatabilirsiniz.
              </p>
              <Link href="/panel/taleplerim" className="btn-primary w-full">
                Gelen Teklifleri Yönet
              </Link>
            </div>
          ) : !currentUserId ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card space-y-4">
              <h3 className="font-display text-lg font-bold text-brand-navy">
                Bu Talebe Fiyat Teklifi Verin
              </h3>
              <p className="text-sm text-slate-600">
                Üretici, fason atölye veya toptancı hesabınızla giriş yaparak
                marka sahibine doğrudan birim fiyat ve termin teklifi
                iletebilirsiniz.
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <Link
                  href={`/giris?next=/talepler/${rfq.id}`}
                  className="btn-primary flex-1"
                >
                  Giriş Yap
                </Link>
                <Link href="/kayit" className="btn-secondary flex-1">
                  Üretici Kaydı Aç
                </Link>
              </div>
            </div>
          ) : existingOffer ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 shadow-card space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 font-display text-lg font-bold">
                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                <span>Teklifiniz İletildi</span>
              </div>
              <p className="text-sm text-emerald-900/80">
                Bu talebe daha önce{' '}
                <strong>{formatTRY(existingOffer.estimated_unit_price)}</strong>{' '}
                birim fiyat ve{' '}
                <strong>{existingOffer.estimated_days} gün</strong> termin
                teklifi gönderdiniz.
              </p>
              <p className="text-xs font-semibold text-emerald-800">
                Durum:{' '}
                {existingOffer.status === 'accepted'
                  ? 'Kabul Edildi'
                  : existingOffer.status === 'rejected'
                  ? 'Reddedildi'
                  : 'Marka Sahibi İnceliyor'}
              </p>
              <Link href="/panel/tekliflerim" className="btn-secondary w-full">
                Tekliflerim Paneline Git
              </Link>
            </div>
          ) : supplierCompanies.length === 0 ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 shadow-card space-y-3">
              <div className="flex items-center gap-2 text-amber-900 font-display text-lg font-bold">
                <Building2 className="h-5 w-5 text-amber-600" />
                <span>Önce Firma Profilinizi Oluşturun</span>
              </div>
              <p className="text-sm text-amber-900/80">
                Üretim taleplerine teklif verebilmek için panelinizden atölye
                veya toptan firma vitrininizi tanımlamanız gerekir (2 dakika
                sürer).
              </p>
              <Link href="/panel/firmam" className="btn-primary w-full">
                Firma Profilimi Oluştur
              </Link>
            </div>
          ) : (
            <SubmitOfferForm
              requestId={rfq.id}
              requestQuantity={rfq.quantity}
              companies={supplierCompanies}
            />
          )}
        </aside>
      </div>
    </div>
  );
}
