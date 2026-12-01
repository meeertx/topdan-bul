import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { BRAND } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'KVKK Aydınlatma Metni',
  description:
    '6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında TopdanBul B2B platformu aydınlatma metni.',
};

export default function KvkkPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-card space-y-6">
        <div className="border-b border-slate-100 pb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-corporate">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-primary" />
            6698 Sayılı KVKK Kapsamında
          </span>
          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-brand-navy">
            Kişisel Verilerin Korunması Aydınlatma Metni
          </h1>
          <p className="mt-1.5 text-xs text-slate-500">
            Son Güncelleme: Aralık 2026 • Veri Sorumlusu: {BRAND.name} ({BRAND.domain})
          </p>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-slate-600">
          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              1. Veri Sorumlusu ve Kapsam
            </h2>
            <p>
              {BRAND.name} ({BRAND.domain}), İstanbul merkezli giyim markaları,
              butikler, fason atölyeler, toptancılar ve kumaş tedarikçilerini
              buluşturan bir B2B keşif ve teklif (RFQ) eşleştirme platformudur.
              6698 sayılı Kişisel Verilerin Korunması Kanunu (&ldquo;KVKK&rdquo;)
              uyarınca kullanıcılarımıza ait kişisel veriler aşağıda açıklanan
              kapsamda işlenmektedir.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              2. İşlenen Kişisel Veriler
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Kimlik ve İletişim Bilgileri:</strong> Ad soyad, e-posta
                adresi, telefon ve WhatsApp numarası.
              </li>
              <li>
                <strong>Ticari / Kurumsal Bilgiler:</strong> Marka, butik,
                atölye veya firma adı, semt/adres bilgisi, Instagram hesabı,
                üretim kapasitesi ve uzmanlık kategorileri.
              </li>
              <li>
                <strong>Platform İşlem Verileri:</strong> Oluşturulan üretim
                talepleri (RFQ), verilen/alınan teklifler, favori firmalar ve
                iletişim tıklama istatistikleri.
              </li>
              <li>
                <strong>İşlem Güvenliği Verileri:</strong> Oturum çerezleri, IP
                tabanlı hız sınırlama kayıtları ve kimlik doğrulama logları.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              3. Kişisel Verilerin İşlenme Amaçları
            </h2>
            <p>
              Kişisel verileriniz; üyelik hesabınızın oluşturulması ve
              yönetilmesi, alıcı markalar ile tekstil üreticilerinin
              eşleştirilmesi, teklif ve talep bildirim e-postalarının
              gönderilmesi, platform güvenliğinin sağlanması ve yasal
              yükümlülüklerin yerine getirilmesi amaçlarıyla KVKK m. 5/2
              kapsamında sözleşmenin kurulması/ifası ve meşru menfaat hukuki
              sebeplerine dayalı olarak işlenmektedir.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              4. Verilerin Aktarılması
            </h2>
            <p>
              Üretici/toptancı vitrininde paylaşmayı tercih ettiğiniz iş yeri
              iletişim bilgileri (WhatsApp, telefon, adres) alıcı markaların
              size ulaşabilmesi amacıyla platformda yayınlanır. Alıcı kullanıcıların
              kişisel e-posta ve telefon bilgileri kamuya açık olarak yayınlanmaz.
              Teknik altyapı ve bildirim gönderimi için güvenilir bulut ve
              e-posta servis sağlayıcılarıyla yalnızca hizmetin ifası için
              gerekli ölçüde paylaşım yapılabilir.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              5. KVKK Madde 11 Kapsamındaki Haklarınız
            </h2>
            <p>
              Kişisel verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini
              veya silinmesini talep etme ve kanuna aykırı işleme halinde itiraz
              etme haklarınızı kullanmak için{' '}
              <a
                href={`mailto:${BRAND.supportEmail}`}
                className="font-semibold text-brand-primary hover:underline"
              >
                {BRAND.supportEmail}
              </a>{' '}
              adresine başvurabilirsiniz.
            </p>
          </section>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs font-semibold">
          <Link href="/gizlilik-politikasi" className="text-brand-primary hover:underline">
            Gizlilik Politikası
          </Link>
          <Link href="/kullanim-kosullari" className="text-brand-primary hover:underline">
            Kullanım Koşulları
          </Link>
          <Link href="/kayit" className="text-slate-500 hover:text-brand-navy">
            Kayıt Ekranına Dön
          </Link>
        </div>
      </div>
    </div>
  );
}
