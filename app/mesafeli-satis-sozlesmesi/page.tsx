import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { FileCheck2 } from 'lucide-react';
import { BRAND } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Mesafeli Satış Sözleşmesi',
  description:
    'TopdanBul dijital hizmet ve üyelik paketlerine ilişkin Mesafeli Satış Sözleşmesi çerçevesi.',
};

export default function MesafeliSatisSozlesmesiPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-card space-y-6">
        <div className="border-b border-slate-100 pb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-corporate">
            <FileCheck2 className="h-3.5 w-3.5 text-brand-primary" />
            6502 Sayılı Kanun &amp; Mesafeli Sözleşmeler Yönetmeliği
          </span>
          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-brand-navy">
            Mesafeli Satış Sözleşmesi
          </h1>
          <p className="mt-1.5 text-xs text-slate-500">
            Son Güncelleme: Aralık 2026 • Hizmet Sağlayıcı: {BRAND.name} ({BRAND.domain})
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs sm:text-sm text-emerald-900 leading-relaxed">
          <strong>Şeffaflık Notu:</strong> {BRAND.name} şu an başlangıç döneminde
          hem alıcı markalar hem de üretici/toptancılar için{' '}
          <strong>tamamen ücretsiz ve %0 komisyonlu</strong> olarak sunulmaktadır.
          Platform üzerinden herhangi bir kredi kartı veya ödeme bilgisi
          alınmamaktadır. İşbu sözleşme, ileride devreye alınabilecek isteğe
          bağlı dijital vitrin/abonelik hizmetleri için yasal çerçeveyi
          belirler.
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-slate-600">
          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              1. Taraflar ve Konu
            </h2>
            <p>
              İşbu sözleşme, {BRAND.domain} alan adı üzerinden hizmet sunan{' '}
              {BRAND.name} (&ldquo;Hizmet Sağlayıcı&rdquo;) ile platforma üye
              olan gerçek veya tüzel kişi (&ldquo;Alıcı / Üye&rdquo;) arasında,
              elektronik ortamda sunulabilecek dijital hizmet paketlerinin (ör.
              isteğe bağlı öne çıkarma veya kurumsal üyelik paketleri) satış ve
              ifasına ilişkin hak ve yükümlülükleri düzenler.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              2. Platformun Aracılık Dışı Konumu
            </h2>
            <p>
              {BRAND.name}, alıcı markalar ile fason atölye/toptancılar arasında
              yapılan tekstil üretim, numune ve toptan mal alım-satım
              sözleşmelerinin tarafı değildir. Üretici ve alıcı arasındaki
              ticari anlaşma, faturalandırma, ödeme ve teslimat süreçleri
              doğrudan taraflar arasında yürütülür.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              3. Fiyatlandırma ve Gizli Ücret Yasağı
            </h2>
            <p>
              Platformda hiçbir gizli ücret, sürpriz komisyon veya otomatik
              kesinti uygulanmaz. İleride ücretli dijital paketler sunulması
              halinde KDV dahil toplam bedel, süre ve kapsam ödeme adımından
              önce açıkça Ön Bilgilendirme Formu’nda gösterilir ve kullanıcının
              açık onayı olmadan tahsilat yapılmaz.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              4. Cayma Hakkı ve İade
            </h2>
            <p>
              Ücretli bir dijital hizmet satın alınması halinde, ilgili mevzuat
              kapsamında <strong>14 (on dört) gün</strong> içinde cayma ve iade
              talebi koşulları{' '}
              <Link href="/iade-politikasi" className="font-semibold text-brand-primary hover:underline">
                14 Gün İade Politikası
              </Link>{' '}
              sayfasında açıkça düzenlenmiştir.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              5. İletişim ve Uyuşmazlık Çözümü
            </h2>
            <p>
              Tüm sözleşme ve bildirim talepleri için{' '}
              <a
                href={`mailto:${BRAND.supportEmail}`}
                className="font-semibold text-brand-primary hover:underline"
              >
                {BRAND.supportEmail}
              </a>{' '}
              adresinden ulaşabilirsiniz. Uyuşmazlıklarda İstanbul Tüketici
              Hakem Heyetleri ve Mahkemeleri (ticari işlemlerde İstanbul Ticaret
              Mahkemeleri) yetkilidir.
            </p>
          </section>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs font-semibold">
          <Link href="/on-bilgilendirme-formu" className="text-brand-primary hover:underline">
            Ön Bilgilendirme Formu
          </Link>
          <Link href="/iade-politikasi" className="text-brand-primary hover:underline">
            14 Gün İade Politikası
          </Link>
          <Link href="/kullanim-kosullari" className="text-brand-primary hover:underline">
            Kullanım Koşulları
          </Link>
        </div>
      </div>
    </div>
  );
}
