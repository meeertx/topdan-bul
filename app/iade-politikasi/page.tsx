import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { RotateCcw } from 'lucide-react';
import { BRAND } from '@/lib/constants';

export const metadata: Metadata = {
  title: '14 Gün Cayma ve İade Politikası',
  description:
    'TopdanBul 14 günlük cayma hakkı, ücret iadesi süreçleri ve B2B aracısız ticaret bilgilendirmesi.',
};

export default function IadePolitikasiPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-card space-y-6">
        <div className="border-b border-slate-100 pb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-corporate">
            <RotateCcw className="h-3.5 w-3.5 text-brand-primary" />
            14 Gün Şeffaf İade Çerçevesi
          </span>
          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-brand-navy">
            14 Gün Cayma ve İade Politikası
          </h1>
          <p className="mt-1.5 text-xs text-slate-500">
            Son Güncelleme: Aralık 2026 • {BRAND.domain}
          </p>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-slate-600">
          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              1. Mevcut Ücretsiz Dönem
            </h2>
            <p>
              {BRAND.name} şu an hem markalar hem üreticiler için tamamen
              ücretsiz olarak sunulmaktadır; herhangi bir üyelik ücreti veya
              komisyon tahsil edilmez.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              2. İleride Sunulabilecek Dijital Hizmetlerde 14 Gün Cayma Hakkı
            </h2>
            <p>
              İleride platform üzerinden isteğe bağlı ücretli bir dijital paket
              veya abonelik satın alınması durumunda, kullanıcı herhangi bir
              gerekçe göstermeksizin ve cezai şart ödemeksizin satın alma
              tarihinden itibaren <strong>14 (on dört) gün</strong> içinde cayma
              hakkını kullanabilir.
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                Cayma bildiriminin{' '}
                <a
                  href={`mailto:${BRAND.supportEmail}`}
                  className="font-semibold text-brand-primary hover:underline"
                >
                  {BRAND.supportEmail}
                </a>{' '}
                adresine yazılı olarak iletilmesi yeterlidir.
              </li>
              <li>
                Onaylanan iade tutarı, cayma bildiriminin ulaşmasından itibaren
                en geç <strong>14 gün</strong> içinde ödemenin yapıldığı yöntemle
                eksiksiz iade edilir.
              </li>
              <li>
                Mesafeli Sözleşmeler Yönetmeliği m. 15 uyarınca; kullanıcının
                açık onayıyla cayma süresi dolmadan ifasına başlanan ve
                tamamlanan tek seferlik dijital hizmetlerde istisna hükümleri
                önceden açıkça bilgilendirilerek uygulanır.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              3. Üretici – Alıcı Arasındaki Tekstil Siparişleri
            </h2>
            <p>
              {BRAND.name}, alıcı markalar ile atölye/toptancılar arasındaki
              tekstil ürün veya fason dikim siparişlerinde ödeme tahsilatı
              yapmaz. Üretim siparişlerine ilişkin numune onayı, kusurlu ürün
              telafisi ve ticari iade şartları doğrudan alıcı ile ilgili
              üretici firma arasındaki sözleşmeye tabidir.
            </p>
          </section>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs font-semibold">
          <Link href="/mesafeli-satis-sozlesmesi" className="text-brand-primary hover:underline">
            Mesafeli Satış Sözleşmesi
          </Link>
          <Link href="/on-bilgilendirme-formu" className="text-brand-primary hover:underline">
            Ön Bilgilendirme Formu
          </Link>
          <Link href="/kullanim-kosullari" className="text-brand-primary hover:underline">
            Kullanım Koşulları
          </Link>
        </div>
      </div>
    </div>
  );
}
