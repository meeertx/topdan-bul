import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  Compass,
  Mail,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { BRAND, ISTANBUL_DISTRICTS } from '@/lib/constants';

export const metadata: Metadata = {
  title: 'Hakkımızda',
  description:
    'TopdanBul — İstanbul Merter, Güngören, Zeytinburnu, Laleli ve Osmanbey tekstil ekosistemini dijitalleştiren B2B keşif ve eşleştirme platformu hakkında.',
  alternates: {
    canonical: '/hakkimizda',
  },
};

const CORE_PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Şeffaf ve Komisyonsuz Ticaret',
    description:
      'Üretici ile marka arasına aracı veya gizli komisyon koymadan, doğrudan ve sürdürülebilir B2B iş ortaklıkları kurulmasını sağlıyoruz.',
  },
  {
    icon: BadgeCheck,
    title: 'Sahadan Doğrulanmış Ekosistem',
    description:
      'Merter, Güngören, Zeytinburnu, Laleli ve Osmanbey sokaklarındaki gerçek fason atölyeleri, toptancıları ve kumaş depolarını dijital vitrine taşıyoruz.',
  },
  {
    icon: Target,
    title: 'Düşük MOQ ve Doğru Eşleşme',
    description:
      'Yeni kurulan girişimlerin en büyük engeli olan minimum sipariş adedi belirsizliğini şeffaf MOQ, kumaş ve kategori filtreleriyle ortadan kaldırıyoruz.',
  },
  {
    icon: Users,
    title: 'Üretici Dostu Dijitalleşme',
    description:
      'Yıllardır kaliteli üretim yapan ancak dijitalde görünür olmayan atölyelere dakikalar içinde profesyonel bir vitrin ve yeni marka ağı sunuyoruz.',
  },
] as const;

export default function HakkimizdaPage() {
  return (
    <div className="flex flex-col">
      {/* Üst Kurumsal Hero */}
      <section className="bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#1D4ED8] text-white py-12 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-widest text-sky-300">
              Kurumsal • {BRAND.domain}
            </p>
            <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              İstanbul’un Tekstil Gücünü Yeni Nesil Markalarla Buluşturuyoruz.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-blue-100/90 leading-relaxed">
              TopdanBul, Merter’den Osmanbey’e uzanan tekstil üretim ve toptan
              ekosistemini şeffaf, hızlı ve erişilebilir bir B2B keşif
              platformuna dönüştürmek için kuruldu.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-14">
        {/* Hikayemiz & Misyon */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
              Neden TopdanBul?
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy">
              Sokak Sokak Atölye Arama Devrini Kapatıyoruz
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600">
              Türkiye, hazır giyim üretiminde önde gelen merkezlerden biri
              olmasına rağmen; yeni bir giyim markası kuran girişimciler, butik
              sahipleri ve e-ticaret satıcıları hâlâ uygun fason atölye, düşük
              adet çalışan dikimhane veya stok kumaş tedarikçisi bulmak için
              uzun süre saha araştırması yapmak zorunda kalıyor.
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600">
              Diğer yanda Merter, Güngören, Zeytinburnu, Laleli ve Osmanbey’de
              üretim yapan çok sayıda işletme, dijitalde doğru alıcıya ulaşmakta
              zorlanıyor. <strong>TopdanBul</strong>, bu iki tarafı şeffaf
              minimum sipariş adedi (MOQ), uzmanlık kategorisi, interaktif
              harita ve doğrudan WhatsApp bağlantısıyla tek çatı altında
              buluşturur.
            </p>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-card space-y-5">
            <BrandLogo size="md" variant="light" showSlogan />

            <div className="space-y-3 border-t border-slate-100 pt-4 text-sm text-slate-600">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-brand-primary shrink-0 mt-1" />
                <div>
                  <p className="font-bold text-brand-navy">Faaliyet Merkezi</p>
                  <p className="text-xs text-slate-500">
                    Merter, Güngören, Zeytinburnu, Laleli &amp; Osmanbey —
                    İstanbul
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="h-4 w-4 text-brand-primary shrink-0 mt-1" />
                <div>
                  <p className="font-bold text-brand-navy">Kurumsal İletişim</p>
                  <a
                    href={`mailto:${BRAND.supportEmail}`}
                    className="text-xs font-semibold text-brand-primary hover:underline"
                  >
                    {BRAND.supportEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MessageCircle className="h-4 w-4 text-[#16A34A] shrink-0 mt-1" />
                <div>
                  <p className="font-bold text-brand-navy">İş Modelimiz</p>
                  <p className="text-xs text-slate-500">
                    %0 Komisyon — Doğrudan B2B keşif, talep (RFQ) ve WhatsApp
                    eşleştirme.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Temel İlkelerimiz */}
        <section>
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
              Değerlerimiz
            </span>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-brand-navy">
              TopdanBul’un 4 Temel İlkesi
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand-primary border border-brand-soft-border">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-brand-navy">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Kapsadığımız İstanbul Tekstil Bölgeleri */}
        <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
                Bölgesel Uzmanlık
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-brand-navy">
                İstanbul Tekstil Merkezleri Ağımız
              </h2>
            </div>
            <Link
              href="/kesfet?view=map"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-primary hover:underline"
            >
              Haritada İncele
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {ISTANBUL_DISTRICTS.map((district) => (
              <Link
                key={district.slug}
                href={`/bolge/${district.slug}`}
                className="group rounded-xl border border-slate-200 bg-brand-bg p-4 transition-all hover:border-brand-primary hover:bg-brand-soft/60"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-brand-navy group-hover:text-brand-primary">
                    {district.name}
                  </span>
                  <MapPin className="h-4 w-4 text-brand-primary" />
                </div>
                <p className="mt-1 text-xs text-slate-500 leading-snug">
                  {district.highlight}
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* Alt CTA */}
        <section className="rounded-2xl bg-brand-navy p-6 sm:p-10 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold">
              TopdanBul Ekosistemine Katılın
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Onaylı üreticileri keşfedin veya firmanız için ücretsiz dijital
              vitrin oluşturun.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 shrink-0 w-full md:w-auto">
            <Link href="/kesfet" className="btn-primary px-6 py-3">
              <Compass className="h-4 w-4" />
              Üreticileri Keşfet
            </Link>
            <Link
              href="/kayit"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-600 bg-slate-800 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700"
            >
              <Building2 className="h-4 w-4" />
              Ücretsiz Katıl
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
