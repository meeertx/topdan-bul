import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { FileText } from 'lucide-react';
import { BRAND } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Kullanım Koşulları',
  description: 'TopdanBul B2B tekstil keşif ve teklif eşleştirme platformu kullanım koşulları.',
};

export default function KullanimKosullariPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-card space-y-6">
        <div className="border-b border-slate-100 pb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-corporate">
            <FileText className="h-3.5 w-3.5 text-brand-primary" />
            Platform Sözleşmesi
          </span>
          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-brand-navy">
            TopdanBul Kullanım Koşulları
          </h1>
          <p className="mt-1.5 text-xs text-slate-500">
            Son Güncelleme: Aralık 2026 • {BRAND.domain}
          </p>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-slate-600">
          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              1. Platformun Rolü
            </h2>
            <p>
              {BRAND.name}, giyim markaları ve alıcılar ile fason atölyeleri,
              toptancıları ve kumaş tedarikçilerini bir araya getiren komisyonsuz
              bir B2B keşif ve teklif toplama platformudur. Platform üzerinden
              ödeme tahsilatı veya lojistik aracılığı yapılmaz; ticari sözleşme,
              numune onayı ve ödeme süreçleri doğrudan alıcı ile üretici arasında
              yürütülür.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              2. Üyelik ve Doğru Bilgi Beyanı
            </h2>
            <p>
              Üretici/toptancı hesapları yalnızca gerçekte faaliyet gösteren
              işletmeleri adına doğru MOQ, termin, adres ve iletişim bilgileriyle
              vitrin oluşturmakla yükümlüdür. Alıcı markalar ise gerçek üretim
              veya toptan tedarik ihtiyacı için talep (RFQ) açmayı taahhüt eder.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              3. Yasaklı Kullanımlar
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Yanıltıcı firma kaydı, sahte teklif veya spam talep oluşturmak.</li>
              <li>
                Platformdaki iletişim bilgilerini otomatik yazılımlarla toplamak
                (scraping) veya izinsiz toplu pazarlama için kullanmak.
              </li>
              <li>
                Başka bir işletmenin marka, fotoğraf veya kimliğini izinsiz
                kullanmak.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              4. Onaylı Üretici Rozeti ve Moderasyon
            </h2>
            <p>
              &ldquo;Onaylı Üretici&rdquo; rozeti, ilgili atölye veya toptancının
              TopdanBul saha ekibi tarafından temel varlık/iletişim doğrulamasından
              geçtiğini ifade eder; ticari garanti niteliği taşımaz. {BRAND.name},
              kurallara aykırı hesap veya içerikleri önceden bildirim yapmaksızın
              askıya alma hakkını saklı tutar.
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
        </div>
      </div>
    </div>
  );
}
