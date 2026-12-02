import * as React from 'react';
import type { Metadata } from 'next';
import {
  CheckCircle2,
  Clock,
  FilePlus2,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { CreateRfqWizard } from '@/components/rfq/CreateRfqWizard';

export const metadata: Metadata = {
  title: 'Üretim Talebi (RFQ) Oluştur',
  description:
    'Markanız için fason üretim, hazır toptan veya kumaş tedarik talebi oluşturun; İstanbul’daki onaylı üreticilerden doğrudan teklif alın.',
};

export default function TalepOlusturPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft border border-brand-soft-border px-3 py-1 text-xs font-bold text-brand-corporate mb-3">
          <FilePlus2 className="h-3.5 w-3.5 text-brand-primary" />
          <span>Ücretsiz B2B Talep Sihirbazı</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-brand-navy">
          Yeni Üretim / Tedarik Talebi (RFQ) Oluştur
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600">
          3 kısa adımda ihtiyacınızı tanımlayın. Talebiniz uzmanlık kategorisi
          eşleşen Merter, Güngören, Zeytinburnu, Laleli ve Osmanbey üreticilerine
          anında iletilsin.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8">
          <CreateRfqWizard />
        </div>

        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
            <h2 className="font-display text-base font-bold text-brand-navy flex items-center gap-2">
              <Info className="h-4 w-4 text-brand-primary" />
              Hızlı & Net Teklif Almanın İpuçları
            </h2>

            <ul className="space-y-3 text-xs sm:text-sm text-slate-600">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0 mt-0.5" />
                <span>
                  <strong>Gramaj ve kumaş içeriği yazın:</strong> Örn. “320 GSM
                  20/1 %100 pamuk süprem” yazmak üreticinin anında doğru maliyet
                  çıkarmasını sağlar.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0 mt-0.5" />
                <span>
                  <strong>Kalıp ve numune durumunu belirtin:</strong> Kalıbınız
                  hazırsa veya numuneden çalışılacaksa açıklamada mutlaka
                  paylaşın.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-brand-primary shrink-0 mt-0.5" />
                <span>
                  <strong>Referans görsel ekleyin:</strong> Model veya dikiş
                  detayı gösteren fotoğraflar teklif kalitesini artırır.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-brand-soft/70 p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-brand-corporate">
              <Clock className="h-4 w-4 text-brand-primary" />
              <span>Ortalama İlk Teklif: 4 Saat</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              Talebiniz yayınlandığında ilgili kategorideki kayıtlı üreticilere
              otomatik e-posta bildirimi gönderilir. Gelen teklifleri
              panelinizden kıyaslayabilirsiniz.
            </p>
            <div className="flex items-center gap-1.5 pt-1 text-xs font-semibold text-brand-corporate">
              <ShieldCheck className="h-4 w-4 text-brand-primary" />
              <span>%100 Ücretsiz ve Komisyonsuz</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
