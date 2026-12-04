import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, ShieldAlert, Trash2 } from 'lucide-react';
import { getCachedProfile } from '@/lib/supabase/auth-cache';
import { BRAND } from '@/lib/constants';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Veri Silme ve Hesap Kapatma Talebi',
  description:
    'KVKK Madde 11 kapsamında TopdanBul hesabınızı ve kişisel verilerinizi kalıcı olarak silme veya veri silme talebi iletme.',
};

export default async function VeriSilmeTalebiPage() {
  const profile = await getCachedProfile();
  const panelHref =
    profile?.role === 'supplier' ? '/panel/uretici#veri-silme' : '/panel/musteri#veri-silme';

  const mailtoHref = `mailto:${BRAND.supportEmail}?subject=${encodeURIComponent(
    'KVKK Kişisel Veri Silme Talebi'
  )}&body=${encodeURIComponent(
    'Merhaba TopdanBul KVKK Ekibi,\n\n6698 sayılı KVKK Madde 11 kapsamında platformda kayıtlı kişisel verilerimin ve hesabımın kalıcı olarak silinmesini talep ediyorum.\n\nKayıtlı E-Posta Adresim: \nAd Soyad: \n'
  )}`;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-card space-y-6">
        <div className="border-b border-slate-100 pb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 border border-red-200 px-3 py-1 text-xs font-bold text-red-700">
            <ShieldAlert className="h-3.5 w-3.5" />
            KVKK Madde 11 — Veri Silme Hakkı
          </span>
          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-brand-navy">
            Kişisel Veri Silme ve Hesap Kapatma Talebi
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Hesabınızı ve kişisel verilerinizi panelinizden anında kendiniz
            silebilir veya e-posta üzerinden KVKK veri silme başvurusu
            iletebilirsiniz.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-slate-200 bg-brand-bg p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Trash2 className="h-5 w-5" />
              </div>
              <h2 className="font-display text-base font-bold text-brand-navy">
                Seçenek 1: Panelden Anında Sil
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Hesabınıza giriş yaptıktan sonra profil sayfanızın altındaki{' '}
                <strong>Hesabımı ve Verilerimi Kalıcı Sil</strong> seçeneğiyle
                tüm kişisel verilerinizi (profil, talepler, teklifler, favoriler)
                anında kaldırabilirsiniz.
              </p>
            </div>
            <Link
              href={profile ? panelHref : '/giris?next=/veri-silme-talebi'}
              className="btn-primary w-full text-xs sm:text-sm"
            >
              {profile ? 'Panelde Hesap Silme Bölümüne Git' : 'Giriş Yap ve Hesabımı Sil'}
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-brand-bg p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand-primary">
                <Mail className="h-5 w-5" />
              </div>
              <h2 className="font-display text-base font-bold text-brand-navy">
                Seçenek 2: E-Posta ile KVKK Başvurusu
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Hesabınıza erişemiyorsanız veya sahadan eklenmiş bir firma
                kaydının kaldırılmasını istiyorsanız kayıtlı e-postanızla
                başvurun; talebiniz KVKK kapsamında en geç 30 gün (hedef 3 iş
                günü) içinde sonuçlandırılır.
              </p>
            </div>
            <a href={mailtoHref} className="btn-secondary w-full text-xs sm:text-sm">
              <Mail className="h-4 w-4 text-brand-primary" />
              KVKK Veri Silme E-Postası Gönder
            </a>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs font-semibold">
          <Link href="/kvkk" className="text-brand-primary hover:underline">
            KVKK Aydınlatma Metni
          </Link>
          <Link href="/gizlilik-politikasi" className="text-brand-primary hover:underline">
            Gizlilik Politikası
          </Link>
          <Link href="/cerez-politikasi" className="text-brand-primary hover:underline">
            Çerez Politikası
          </Link>
        </div>
      </div>
    </div>
  );
}
