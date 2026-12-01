import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { BRAND } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Gizlilik ve Çerez Politikası',
  description: 'TopdanBul platformu gizlilik, veri güvenliği ve çerez kullanımı politikası.',
};

export default function GizlilikPolitikasiPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-card space-y-6">
        <div className="border-b border-slate-100 pb-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-corporate">
            <Lock className="h-3.5 w-3.5 text-brand-primary" />
            Veri Güvenliği
          </span>
          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-brand-navy">
            Gizlilik ve Çerez Politikası
          </h1>
          <p className="mt-1.5 text-xs text-slate-500">
            Son Güncelleme: Aralık 2026 • {BRAND.domain}
          </p>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-slate-600">
          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              1. Gizlilik Yaklaşımımız
            </h2>
            <p>
              {BRAND.name} üzerinde oluşturduğunuz hesap, üretim talebi ve firma
              bilgileri yalnızca B2B tedarik ve üretim eşleştirmesi kapsamında
              kullanılır. Kullanıcı verileri üçüncü parti reklam ağlarına
              satılmaz veya izinsiz paylaşılmaz.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              2. Çerez (Cookie) Kullanımı
            </h2>
            <p>
              Platformumuzda yalnızca oturumunuzu güvenli biçimde sürdürmek
              (`HttpOnly`, `SameSite=Lax` kimlik doğrulama çerezleri) ve favori
              tercihlerinizi saklamak için zorunlu işlevsel çerezler kullanılır.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              3. Veri Güvenliği Önlemleri
            </h2>
            <p>
              Tüm bağlantılar HTTPS üzerinden şifrelenir. Veritabanı katmanında
              satır bazlı erişim kontrolü (Row Level Security), oturum bazlı rol
              izolasyonu ve kötüye kullanım önleyici hız sınırlama (rate
              limiting) uygulanmaktadır.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-base font-bold text-brand-navy">
              4. İletişim
            </h2>
            <p>
              Gizlilik veya hesap silme talepleriniz için{' '}
              <a
                href={`mailto:${BRAND.supportEmail}`}
                className="font-semibold text-brand-primary hover:underline"
              >
                {BRAND.supportEmail}
              </a>{' '}
              üzerinden bizimle iletişime geçebilirsiniz.
            </p>
          </section>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs font-semibold">
          <Link href="/kvkk" className="text-brand-primary hover:underline">
            KVKK Aydınlatma Metni
          </Link>
          <Link href="/kullanim-kosullari" className="text-brand-primary hover:underline">
            Kullanım Koşulları
          </Link>
        </div>
      </div>
    </div>
  );
}
