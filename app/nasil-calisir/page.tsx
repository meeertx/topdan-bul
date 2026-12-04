import * as React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardList,
  Compass,
  Factory,
  HelpCircle,
  MessageCircle,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { JsonLd } from '@/components/seo/JsonLd';

export const metadata: Metadata = {
  title: 'Nasıl Çalışır?',
  description:
    'TopdanBul ile giyim markaları ve butikler fason atölyelere, toptancılara ve kumaş tedarikçilerine nasıl komisyonsuz bağlanır? Adım adım çalışma modeli.',
  alternates: {
    canonical: '/nasil-calisir',
  },
};

const BUYER_STEPS = [
  {
    step: '01',
    title: 'Filtrele veya Üretim Talebi (RFQ) Aç',
    description:
      'Keşfet sayfasında kategori, minimum sipariş adedi (50 adet altı dahil) ve İstanbul semtine göre arama yapın ya da 3 adımlı talep sihirbazıyla ihtiyacınızı yayınlayın.',
  },
  {
    step: '02',
    title: 'Uzman Üreticilerden Teklif Topla',
    description:
      'Yayınladığınız talep, ilgili kategoride kayıtlı fason atölyelere ve toptancılara e-posta ile bildirilir. Birim fiyat ve teslim süresi tekliflerini panelinizde kıyaslayın.',
  },
  {
    step: '03',
    title: 'WhatsApp ile Doğrudan Bağlan',
    description:
      'Beğendiğiniz üreticiyle hiçbir aracı veya platform engeli olmadan tek tıkla WhatsApp üzerinden iletişime geçip kumaş kartelası ve numune sürecini başlatın.',
  },
  {
    step: '04',
    title: '%0 Komisyonla Üretime Geç',
    description:
      'TopdanBul siparişlerinizden komisyon kesmez. Tüm fiyat, ödeme ve teslimat koşullarını doğrudan üreticinizle şeffaf biçimde belirlersiniz.',
  },
] as const;

const SUPPLIER_STEPS = [
  {
    step: '01',
    title: 'Ücretsiz Mağaza / Atölye Vitrini Oluştur',
    description:
      'Firma bilgilerinizi, minimum sipariş adedinizi (MOQ), ortalama termin sürenizi ve atölye/ürün fotoğraflarınızı ekleyerek dakikalar içinde yayına alın.',
  },
  {
    step: '02',
    title: 'Uzmanlık ve Kumaş Etiketlerini İşaretle',
    description:
      'Örneğin "Oversize T-Shirt, 3 İplik Şardonlu Hoodie" gibi uzmanlık alanlarınızı tanımlayın; yalnızca sizin üretim parkurunuza uyan alıcılarla eşleşin.',
  },
  {
    step: '03',
    title: 'Yeni Taleplerden Anında Haberdar Ol',
    description:
      'Markalar kategorinizde yeni bir üretim talebi açtığında e-posta bildirimi alın ve Açık Talepler Pazarından birim fiyat + termin teklifinizi iletin.',
  },
  {
    step: '04',
    title: 'Doğrudan WhatsApp Müşterisi Kazan',
    description:
      'Marka sahipleri vitrininizden veya teklifinizden tek tıkla WhatsApp hattınıza ulaşır. Panelinizden kaç kişinin vitrininizi gezdiğini ve tıkladığını canlı izleyin.',
  },
] as const;

const FAQ_ITEMS = [
  {
    question: 'TopdanBul yapılan satışlardan veya fason üretimden komisyon alıyor mu?',
    answer:
      'Hayır. TopdanBul %0 komisyon modeliyle çalışır. Alıcı markalar ve üreticiler doğrudan WhatsApp ve telefon üzerinden anlaşır; platform ticaretin ortasına girmez.',
  },
  {
    question: 'Yeni giyim markası kuruyorum, 50 veya 100 adet gibi düşük adetlerle üretim yaptırabilir miyim?',
    answer:
      'Evet. Keşfet ekranındaki "Maksimum MOQ" filtresiyle 30, 50 veya 100 adet altında çalışan fason atölyeleri ve hazır giyim toptancılarını tek tıkla listeleyebilirsiniz.',
  },
  {
    question: '"Onaylı Firma" rozeti ne anlama geliyor?',
    answer:
      'Mavi Onaylı Firma rozeti, TopdanBul saha ekibi tarafından Merter, Güngören, Zeytinburnu, Laleli veya Osmanbey bölgesinde fiziksel adresi ve iletişim bilgileri doğrulanan tedarikçilere verilir.',
  },
  {
    question: 'Üretici veya toptancı olarak vitrin açmak ücretli mi?',
    answer:
      'Başlangıç vitrini oluşturmak, ürün fotoğrafları yüklemek ve açık üretim taleplerine teklif vermek tamamen ücretsizdir.',
  },
] as const;

export default function NasilCalisirPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <div className="flex flex-col">
      <JsonLd data={faqSchema} />
      {/* Üst Kurumsal Başlık Bandı */}
      <section className="bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#1D4ED8] text-white py-12 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-sky-300">
            Sistemin Çalışma Şekli
          </p>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            TopdanBul Nasıl Çalışır?
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-base sm:text-lg text-blue-100/90 leading-relaxed">
            İstanbul tekstil ekosistemindeki üreticilerle giyim markalarını
            aracısız, şeffaf ve hızlı biçimde buluşturan iki yönlü B2B eşleşme
            sistemi.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/kesfet"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand-corporate shadow-sm hover:bg-blue-50 transition-colors"
            >
              <Compass className="h-4 w-4" />
              Üreticileri Keşfet
            </Link>
            <Link
              href="/talep-olustur"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm hover:bg-white/20 transition-colors"
            >
              <ClipboardList className="h-4 w-4" />
              Ücretsiz Talep Aç
            </Link>
          </div>
        </div>
      </section>

      {/* İki Yönlü Çalışma Akışı */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-14">
        {/* 1. Marka / Alıcı Akışı */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-7">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-brand-soft border border-brand-soft-border px-3 py-1 text-xs font-bold text-brand-corporate mb-2">
                <ShoppingBag className="h-3.5 w-3.5 text-brand-primary" />
                <span>Marka &amp; Butik Sahipleri İçin</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy">
                4 Adımda Doğru Üreticiyi Bulun
              </h2>
            </div>
            <Link
              href="/talep-olustur"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-primary hover:underline"
            >
              Hemen Talep Oluştur
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BUYER_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card flex flex-col"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary font-display text-sm font-extrabold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-brand-navy">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Üretici / Toptancı Akışı */}
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 lg:p-10 shadow-card">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-7">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-bold text-brand-navy mb-2">
                <Factory className="h-3.5 w-3.5 text-brand-primary" />
                <span>Fason Atölyeler, Toptancılar &amp; Kumaşçılar İçin</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-navy">
                Atölyenize ve Mağazanıza Yeni Markalar Kazandırın
              </h2>
            </div>
            <Link
              href="/kayit"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-primary hover:underline"
            >
              Üretici Hesabı Aç
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SUPPLIER_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 bg-brand-bg p-5 flex flex-col"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-navy font-display text-sm font-extrabold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-brand-navy">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Güven İlkeleri Bandı */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-blue-200 bg-brand-soft/60 p-5 flex items-start gap-3.5">
            <ShieldCheck className="h-6 w-6 text-brand-primary shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display text-sm font-bold text-brand-corporate">
                %0 Komisyon Modeli
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                TopdanBul bir pazar yeri komisyoncusu değil, B2B keşif ve
                doğrudan bağlantı platformudur.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-brand-soft/60 p-5 flex items-start gap-3.5">
            <BadgeCheck className="h-6 w-6 text-[#0284C7] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display text-sm font-bold text-brand-corporate">
                Sahadan Onaylı Tedarikçiler
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Merter, Güngören, Zeytinburnu, Laleli ve Osmanbey’de yerinde
                doğrulanan atölyeler mavi rozetle ayrılır.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-200 bg-brand-soft/60 p-5 flex items-start gap-3.5">
            <MessageCircle className="h-6 w-6 text-[#16A34A] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display text-sm font-bold text-brand-corporate">
                Hızlı WhatsApp Ticareti
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                Tekstil sektörünün gerçek iletişim dili olan WhatsApp ile tek
                tıkta hazır mesajla görüşme başlatın.
              </p>
            </div>
          </div>
        </div>

        {/* Sıkça Sorulan Sorular */}
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-primary">
              <HelpCircle className="h-4 w-4" />
              Sıkça Sorulan Sorular
            </span>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-brand-navy">
              Merak Edilenler
            </h2>
          </div>

          <div className="space-y-3.5">
            {FAQ_ITEMS.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card"
              >
                <h3 className="font-display text-base font-bold text-brand-navy flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-brand-primary shrink-0 mt-0.5" />
                  <span>{faq.question}</span>
                </h3>
                <p className="mt-2.5 pl-0 sm:pl-7 text-sm leading-relaxed text-slate-600">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Alt CTA */}
        <div className="rounded-2xl bg-brand-navy p-6 sm:p-10 text-white flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold">
              Hazırsanız Hemen Başlayalım
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">
              İster yeni markanız için üretici arayın, ister atölyenizi vitrine
              çıkarın.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 shrink-0 w-full md:w-auto">
            <Link href="/talep-olustur" className="btn-primary px-6 py-3">
              <ClipboardList className="h-4 w-4" />
              Talep Oluştur
            </Link>
            <Link
              href="/kayit"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-600 bg-slate-800 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700"
            >
              <Building2 className="h-4 w-4" />
              Üretici Kaydı Aç
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
