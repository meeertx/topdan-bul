import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Cookie } from 'lucide-react';
import { BRAND } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Çerez Politikası',
  description:
    'TopdanBul platformunda kullanılan zorunlu ve işlevsel çerezler, saklama süreleri ve çerez tercihlerinin yönetimi.',
};

const COOKIE_TABLE = [
  {
    name: 'sb-*-auth-token',
    type: 'Zorunlu (Oturum)',
    purpose:
      'Kullanıcının güvenli oturum açmasını, müşteri/üretici paneli erişimini ve CSRF güvenliğini sağlar.',
    duration: 'Oturum / Yenileme süresince (en fazla 7 gün)',
  },
  {
    name: 'topdanbul_cookie_consent',
    type: 'Zorunlu (Tercih)',
    purpose:
      'Çerez onay bandında seçtiğiniz zorunlu/işlevsel çerez tercihlerini hatırlar.',
    duration: '12 Ay',
  },
] as const;

export default function CerezPolitikasiPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-card space-y-6">
        <div className="border-b border-slate-100 pb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-corporate">
            <Cookie className="h-3.5 w-3.5 text-brand-primary" />
            KVKK Uyumlu Çerez Aydınlatması
          </span>
          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-brand-navy">
            Çerez (Cookie) Politikası
          </h1>
          <p className="mt-1.5 text-xs text-slate-500">
            Son Güncelleme: Aralık 2026 • {BRAND.domain}
          </p>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-slate-600">
          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              1. Çerez Nedir?
            </h2>
            <p>
              Çerezler, ziyaret ettiğiniz web siteleri tarafından tarayıcınıza
              kaydedilen küçük metin dosyalarıdır. {BRAND.name}, kullanıcı
              gizliliğini önceliklendirir ve{' '}
              <strong>
                reklam, profilleme veya üçüncü taraf takip piksel çerezleri (Meta
                Pixel, Google Ads vb.) kullanmaz.
              </strong>
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-base font-bold text-brand-navy">
              2. Platformda Kullanılan Çerezler
            </h2>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[580px] text-left text-xs sm:text-sm">
                <thead className="bg-slate-50 text-brand-navy font-bold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Çerez Adı</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Kullanım Amacı</th>
                    <th className="px-4 py-3">Saklama Süresi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {COOKIE_TABLE.map((row) => (
                    <tr key={row.name}>
                      <td className="px-4 py-3 font-mono text-xs text-brand-corporate">
                        {row.name}
                      </td>
                      <td className="px-4 py-3 font-semibold">{row.type}</td>
                      <td className="px-4 py-3">{row.purpose}</td>
                      <td className="px-4 py-3 whitespace-nowrap">{row.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              3. Harici İçerikler ve Üçüncü Taraf Hizmetler
            </h2>
            <p>
              Harita görünümünde etkileşimli harita karoları OpenStreetMap
              sunucularından, kimlik doğrulama ve veri depolama ise Supabase
              altyapısından sunulur. Bu servisler dışında platformda üçüncü
              taraf reklam veya davranışsal izleme eklentisi çalıştırılmaz.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              4. Çerez Tercihlerinizi Nasıl Yönetebilirsiniz?
            </h2>
            <p>
              Sayfa altındaki <strong>&ldquo;Çerez Tercihleri&rdquo;</strong>{' '}
              bağlantısını kullanarak tercihlerinizi dilediğiniz zaman
              güncelleyebilir veya tarayıcı ayarlarınızdan çerezleri
              silebilirsiniz. Zorunlu oturum çerezlerinin kapatılması halinde
              panel girişi çalışmayabilir.
            </p>
          </section>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs font-semibold">
          <Link href="/kvkk" className="text-brand-primary hover:underline">
            KVKK Aydınlatma Metni
          </Link>
          <Link href="/gizlilik-politikasi" className="text-brand-primary hover:underline">
            Gizlilik Politikası
          </Link>
          <Link href="/veri-silme-talebi" className="text-brand-primary hover:underline">
            Veri Silme Talebi
          </Link>
        </div>
      </div>
    </div>
  );
}
