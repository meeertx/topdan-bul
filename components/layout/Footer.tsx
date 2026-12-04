import * as React from 'react';
import Link from 'next/link';
import { MapPin, Mail, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { CookieSettingsButton } from '@/components/shared/CookieSettingsButton';
import { BRAND, ISTANBUL_DISTRICTS, MAIN_CATEGORIES } from '@/lib/constants';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const etbisUrl = process.env.NEXT_PUBLIC_ETBIS_URL?.trim();

  return (
    <footer className="bg-brand-navy text-slate-300 border-t border-slate-800 pb-24 md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {/* Marka ve Misyon */}
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              <BrandLogo size="md" variant="dark" showSlogan />
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              {BRAND.description}
            </p>
            <div className="inline-flex items-center gap-2 rounded-lg bg-slate-800/80 border border-slate-700 px-3 py-2 text-xs font-medium text-blue-200">
              <ShieldCheck className="h-4 w-4 text-sky-400 shrink-0" />
              <span>%0 Komisyon — Doğrudan Üretici İletişimi</span>
            </div>
          </div>

          {/* Tekstil Bölgeleri */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-4">
              İstanbul Tekstil Merkezleri
            </h3>
            <ul className="space-y-2.5 text-sm">
              {ISTANBUL_DISTRICTS.slice(0, 6).map((district) => (
                <li key={district.slug}>
                  <Link
                    href={`/bolge/${district.slug}`}
                    className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
                  >
                    <MapPin className="h-3.5 w-3.5 text-blue-400" />
                    <span>{district.name} Üreticileri</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Popüler Kategoriler */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-4">
              Üretim Kategorileri
            </h3>
            <ul className="space-y-2.5 text-sm">
              {MAIN_CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={`/kesfet?category=${encodeURIComponent(cat.name)}`}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform & Hızlı Linkler */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white mb-4">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/kesfet"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Üretici & Toptancı Keşfet
                </Link>
              </li>
              <li>
                <Link
                  href="/talep-olustur"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Ücretsiz Üretim Talebi (RFQ) Aç
                </Link>
              </li>
              <li>
                <Link
                  href="/talepler"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Açık Üretim Talepleri Pazarı
                </Link>
              </li>
              <li>
                <Link
                  href="/nasil-calisir"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Nasıl Çalışır?
                </Link>
              </li>
              <li>
                <Link
                  href="/hakkimizda"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Hakkımızda
                </Link>
              </li>
              <li>
                <Link
                  href="/kayit"
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  Üretici / Atölye Kaydı Oluştur
                </Link>
              </li>
              <li className="pt-2">
                <a
                  href={`mailto:${BRAND.supportEmail}`}
                  className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 transition-colors"
                >
                  <Mail className="h-4 w-4" />
                  <span>{BRAND.supportEmail}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6 space-y-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href="/kvkk" className="hover:text-slate-300 transition-colors">
              KVKK Aydınlatma Metni
            </Link>
            <Link
              href="/gizlilik-politikasi"
              className="hover:text-slate-300 transition-colors"
            >
              Gizlilik Politikası
            </Link>
            <Link
              href="/cerez-politikasi"
              className="hover:text-slate-300 transition-colors"
            >
              Çerez Politikası
            </Link>
            <Link
              href="/kullanim-kosullari"
              className="hover:text-slate-300 transition-colors"
            >
              Kullanım Koşulları
            </Link>
            <Link
              href="/mesafeli-satis-sozlesmesi"
              className="hover:text-slate-300 transition-colors"
            >
              Mesafeli Satış Sözleşmesi
            </Link>
            <Link
              href="/on-bilgilendirme-formu"
              className="hover:text-slate-300 transition-colors"
            >
              Ön Bilgilendirme Formu
            </Link>
            <Link
              href="/iade-politikasi"
              className="hover:text-slate-300 transition-colors"
            >
              14 Gün İade Politikası
            </Link>
            <Link
              href="/veri-silme-talebi"
              className="hover:text-slate-300 transition-colors"
            >
              Veri Silme Talebi
            </Link>
            <CookieSettingsButton />
            {etbisUrl && (
              <a
                href={etbisUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-semibold text-blue-300 hover:text-white"
              >
                ETBİS Kayıtlıdır
              </a>
            )}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-slate-800/70 pt-4">
            <p>
              © {currentYear} {BRAND.name} ({BRAND.domain}). Tüm hakları saklıdır.
            </p>
            <p>Merter • Güngören • Zeytinburnu • Laleli • Osmanbey — İstanbul</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
