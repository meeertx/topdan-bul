import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Eye,
  FileText,
  MessageCircle,
  Phone,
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
import { getMockSessionProfile } from '@/lib/mock-auth';
import {
  MOCK_COMPANIES,
  MOCK_SUPPLIER_INTERACTIONS,
  MOCK_SUPPLIER_OFFERS,
} from '@/lib/mock-data';
import { formatNumber, formatRelativeDate } from '@/lib/utils';
import type { Company, LeadInteraction, Profile } from '@/types/database';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Üretici & Toptancı Paneli',
};

interface UreticiDashboardProps {
  searchParams?: {
    profileStatus?: string;
    profileMsg?: string;
  };
}

export default async function UreticiPanelPage({
  searchParams,
}: UreticiDashboardProps) {
  let profile: Profile | null = null;
  let company: Company | null = null;
  let whatsappClicks = 0;
  let phoneClicks = 0;
  let myOffersCount = 0;
  let recentInteractions: LeadInteraction[] = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = createServerSupabaseClient();
      const [user, cachedProfile] = await Promise.all([
        getCachedAuthUser(),
        getCachedProfile(),
      ]);
      profile = cachedProfile;

      if (user) {
        const [companyRes, offerRes] = await Promise.all([
          supabase
            .from('companies')
            .select('*')
            .eq('owner_id', user.id)
            .limit(1)
            .maybeSingle(),
          supabase
            .from('rfq_offers')
            .select('id', { count: 'exact', head: true })
            .eq('supplier_id', user.id),
        ]);

        company = (companyRes.data as Company | null) ?? null;
        myOffersCount = offerRes.count ?? 0;

        if (company) {
          const [recentRes, waCountRes, phoneCountRes] = await Promise.all([
            supabase
              .from('lead_interactions')
              .select('*')
              .eq('company_id', company.id)
              .order('created_at', { ascending: false })
              .limit(6),
            supabase
              .from('lead_interactions')
              .select('id', { count: 'exact', head: true })
              .eq('company_id', company.id)
              .eq('interaction_type', 'whatsapp_click'),
            supabase
              .from('lead_interactions')
              .select('id', { count: 'exact', head: true })
              .eq('company_id', company.id)
              .eq('interaction_type', 'phone_click'),
          ]);

          recentInteractions =
            (recentRes.data as LeadInteraction[] | null) ?? [];
          whatsappClicks = waCountRes.count ?? 0;
          phoneClicks = phoneCountRes.count ?? 0;
        }
      }
    } catch (err) {
      console.error('[UreticiPanelPage] Hata:', err);
    }
  } else {
    profile = getMockSessionProfile();
    company = MOCK_COMPANIES[0];
    myOffersCount = MOCK_SUPPLIER_OFFERS.length;
    recentInteractions = MOCK_SUPPLIER_INTERACTIONS;
    whatsappClicks = MOCK_SUPPLIER_INTERACTIONS.filter(
      (i) => i.interaction_type === 'whatsapp_click'
    ).length;
    phoneClicks = MOCK_SUPPLIER_INTERACTIONS.filter(
      (i) => i.interaction_type === 'phone_click'
    ).length;
  }

  return (
    <div className="space-y-6">
      {/* Karşılama */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center rounded-full bg-brand-soft border border-brand-soft-border px-2.5 py-0.5 text-[11px] font-bold text-brand-corporate mb-1.5">
            Üretici &amp; Toptancı Dashboard
          </span>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-brand-navy">
            Hoş Geldiniz, {profile?.full_name ?? 'Üretici Ortağımız'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Mağaza vitrininizin görüntülenmelerini, gelen WhatsApp tıklamalarını
            ve verdiğiniz teklifleri buradan yönetin.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link href="/panel/firmam" className="btn-primary text-xs sm:text-sm">
            <Building2 className="h-4 w-4" />
            {company ? 'Vitrini Düzenle' : 'Vitrin Oluştur'}
          </Link>
          <Link href="/talepler" className="btn-secondary text-xs sm:text-sm">
            <FileText className="h-4 w-4 text-brand-primary" />
            Açık Talepler
          </Link>
        </div>
      </div>

      {/* KPI Kartları */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Vitrin Görüntülenme
            </span>
            <Eye className="h-4 w-4 text-brand-primary" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-brand-navy">
            {formatNumber(company?.view_count ?? 0)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400 truncate">
            {company ? company.name : 'Vitrin henüz oluşturulmadı'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              WhatsApp Tıklaması
            </span>
            <MessageCircle className="h-4 w-4 text-[#16A34A]" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-brand-navy">
            {formatNumber(whatsappClicks)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Doğrudan müşteri talebi
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Telefon Gösterimi
            </span>
            <Phone className="h-4 w-4 text-brand-primary" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-brand-navy">
            {formatNumber(phoneClicks)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Numaranızı açan alıcılar
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Verdiğim Teklifler
            </span>
            <Send className="h-4 w-4 text-brand-corporate" />
          </div>
          <p className="mt-2 font-display text-2xl font-extrabold text-brand-navy">
            {formatNumber(myOffersCount)}
          </p>
          <Link
            href="/panel/tekliflerim"
            className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-brand-primary hover:underline"
          >
            Teklifleri incele <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Vitrin Durumu + Son Etkileşimler */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-brand-navy flex items-center gap-2">
                <Building2 className="h-4 w-4 text-brand-primary" />
                Mağaza / Atölye Vitrinim
              </h2>
              {company?.is_verified && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#0284C7] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Onaylı
                </span>
              )}
            </div>

            {company ? (
              <div className="space-y-2.5 text-sm">
                <p className="font-display text-lg font-bold text-brand-corporate">
                  {company.name}
                </p>
                <p className="text-slate-600 line-clamp-2">
                  {company.description || 'Firma tanıtımı henüz eklenmemiş.'}
                </p>
                <div className="flex flex-wrap gap-2 pt-2 text-xs font-semibold text-slate-600">
                  <span className="rounded-lg bg-brand-soft px-2.5 py-1 text-brand-corporate">
                    {company.district}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                    MOQ: {formatNumber(company.min_order_qty)} Adet
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1">
                    Termin: {company.lead_time_days} Gün
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500 leading-relaxed">
                Henüz mağaza vitrininizi yayınlamadınız. 4 basit sekmede firma
                bilgilerinizi, uzmanlık kategorilerinizi ve örnek
                fotoğraflarınızı ekleyip hemen yayına alın.
              </p>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-2.5">
            <Link href="/panel/firmam" className="btn-primary text-xs">
              {company ? 'Vitrini Düzenle' : 'Vitrin Oluştur'}
            </Link>
            {company && (
              <Link
                href={`/firma/${company.slug}`}
                className="btn-secondary text-xs"
              >
                Canlı Vitrini Gör
              </Link>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card">
          <h2 className="font-display text-base font-bold text-brand-navy mb-4">
            Son Müşteri Etkileşimleri
          </h2>

          {recentInteractions.length > 0 ? (
            <ul className="divide-y divide-slate-100">
              {recentInteractions.map((item) => {
                const isWa = item.interaction_type === 'whatsapp_click';
                const isPhone = item.interaction_type === 'phone_click';
                return (
                  <li
                    key={item.id}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={
                          isWa
                            ? 'flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#16A34A]'
                            : isPhone
                            ? 'flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand-primary'
                            : 'flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600'
                        }
                      >
                        {isWa ? (
                          <MessageCircle className="h-4 w-4" />
                        ) : isPhone ? (
                          <Phone className="h-4 w-4" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                      </span>
                      <div>
                        <p className="font-semibold text-brand-navy text-xs sm:text-sm">
                          {isWa
                            ? 'WhatsApp hattınıza tıklandı'
                            : isPhone
                            ? 'Telefon numaranız görüntülendi'
                            : 'Üretim talebine teklif gönderildi'}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {formatRelativeDate(item.created_at)}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="rounded-xl bg-brand-bg border border-dashed border-slate-200 p-6 text-center">
              <MessageCircle className="mx-auto h-7 w-7 text-slate-300" />
              <p className="mt-2 text-xs sm:text-sm text-slate-500">
                Müşteriler vitrininizdeki WhatsApp veya telefon butonuna
                tıkladığında anlık hareketler burada görünür.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Hesap & Firma Yetkilisi Bilgileri */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <h2 className="font-display text-base font-bold text-brand-navy flex items-center gap-2">
            <UserIcon className="h-4 w-4 text-brand-primary" />
            Yetkili &amp; İletişim Bilgilerim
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
              redirect('/panel/uretici?profileStatus=ok');
            }
            redirect(
              `/panel/uretici?profileStatus=err&profileMsg=${encodeURIComponent(
                res.message
              )}`
            );
          }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-3 items-end"
        >
          <div>
            <label htmlFor="sup-fullname" className="b2b-label">
              Yetkili Ad Soyad *
            </label>
            <input
              id="sup-fullname"
              name="full_name"
              type="text"
              required
              defaultValue={profile?.full_name ?? ''}
              placeholder="Ad Soyad"
              className="b2b-input"
            />
          </div>

          <div>
            <label htmlFor="sup-company" className="b2b-label">
              Firma / Atölye Adı
            </label>
            <input
              id="sup-company"
              name="company_name"
              type="text"
              defaultValue={profile?.company_name ?? ''}
              placeholder="Örn: Karahan Penye"
              className="b2b-input"
            />
          </div>

          <div>
            <label htmlFor="sup-phone" className="b2b-label">
              Telefon / WhatsApp
            </label>
            <input
              id="sup-phone"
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
