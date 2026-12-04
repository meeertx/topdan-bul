import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ClipboardCheck } from 'lucide-react';
import { BRAND } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Ön Bilgilendirme Formu',
  description:
    'TopdanBul hizmet kapsamı, ücretlendirme şeffaflığı ve dijital hizmetlere ilişkin Ön Bilgilendirme Formu.',
};

export default function OnBilgilendirmeFormuPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-card space-y-6">
        <div className="border-b border-slate-100 pb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-corporate">
            <ClipboardCheck className="h-3.5 w-3.5 text-brand-primary" />
            Şeffaf Hizmet Bilgilendirmesi
          </span>
          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-brand-navy">
            Ön Bilgilendirme Formu
          </h1>
          <p className="mt-1.5 text-xs text-slate-500">
            Son Güncelleme: Aralık 2026 • {BRAND.domain}
          </p>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-slate-600">
          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              1. Hizmet Sağlayıcı Bilgileri
            </h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Platform Adı:</strong> {BRAND.name} ({BRAND.domain})
              </li>
              <li>
                <strong>Faaliyet Bölgesi:</strong> İstanbul (Merter, Güngören,
                Zeytinburnu, Laleli, Osmanbey)
              </li>
              <li>
                <strong>İletişim E-Postası:</strong>{' '}
                <a
                  href={`mailto:${BRAND.supportEmail}`}
                  className="font-semibold text-brand-primary hover:underline"
                >
                  {BRAND.supportEmail}
                </a>
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              2. Hizmetin Temel Nitelikleri ve Mevcut Ücretlendirme
            </h2>
            <p>
              {BRAND.name}, giyim markaları ve alıcıların İstanbul tekstil
              üreticilerini keşfetmesini, ücretsiz üretim talebi (RFQ) açmasını
              ve doğrudan WhatsApp/telefon üzerinden iletişime geçmesini
              sağlar.
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Mevcut Üyelik, Vitrin ve Talep Ücreti:</strong> 0 TL
                (Ücretsiz)
              </li>
              <li>
                <strong>Sipariş / Fason Komisyonu:</strong> %0 (Platform ticari
                işlemden komisyon almaz)
              </li>
              <li>
                <strong>Gizli Ücret / Otomatik Yenileme:</strong> Yoktur.
                Kullanıcıdan ödeme bilgisi talep edilmez.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              3. İleride Sunulabilecek Opsiyonel Dijital Paketler
            </h2>
            <p>
              İleride isteğe bağlı vitrin öne çıkarma veya kurumsal üyelik
              paketleri sunulması durumunda; tüm vergiler dahil fiyat, hizmet
              süresi, ifa zamanı ve 14 gün cayma/iade koşulları satın alma
              onayından önce kullanıcıya açıkça gösterilecektir.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              4. Şikâyet ve Başvuru Yolları
            </h2>
            <p>
              Hizmetle ilgili tüm soru, itiraz ve taleplerinizi{' '}
              <a
                href={`mailto:${BRAND.supportEmail}`}
                className="font-semibold text-brand-primary hover:underline"
              >
                {BRAND.supportEmail}
              </a>{' '}
              üzerinden iletebilirsiniz; başvurular en geç 3 iş günü içinde
              yanıtlanır.
            </p>
          </section>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs font-semibold">
          <Link href="/mesafeli-satis-sozlesmesi" className="text-brand-primary hover:underline">
            Mesafeli Satış Sözleşmesi
          </Link>
          <Link href="/iade-politikasi" className="text-brand-primary hover:underline">
            14 Gün İade Politikası
          </Link>
          <Link href="/kvkk" className="text-brand-primary hover:underline">
            KVKK Aydınlatma Metni
          </Link>
        </div>
      </div>
    </div>
  );
}
