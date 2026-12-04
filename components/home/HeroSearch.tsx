'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { MapPin, Search, SlidersHorizontal } from 'lucide-react';
import { COMPANY_TYPES, ISTANBUL_DISTRICTS } from '@/lib/constants';

const QUICK_FILTERS = [
  { label: 'Max 50 Adet Fason', href: '/kesfet?type=fason_atolye&maxMoq=50' },
  { label: 'Merter Streetwear', href: '/kesfet?district=Merter&category=Oversize+%26+Streetwear' },
  { label: 'Zeytinburnu Kumaş', href: '/kesfet?district=Zeytinburnu&type=kumas_tedarikci' },
  { label: 'Osmanbey Toptan', href: '/kesfet?district=Osmanbey&type=toptanci' },
  { label: 'Onaylı Atölyeler', href: '/kesfet?verified=true' },
] as const;

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = React.useState('');
  const [companyType, setCompanyType] = React.useState('');
  const [district, setDistrict] = React.useState('');

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (companyType) params.set('type', companyType);
    if (district) params.set('district', district);

    const qs = params.toString();
    window.dispatchEvent(new Event('topdanbul:nav-start'));
    router.push(qs ? `/kesfet?${qs}` : '/kesfet');
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <form
        onSubmit={handleSearch}
        className="rounded-2xl bg-white p-2.5 sm:p-3 shadow-2xl border border-blue-200/30"
      >
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-12">
          {/* Arama Kelimesi */}
          <div className="relative sm:col-span-2 lg:col-span-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="hero-q"
              name="q"
              type="text"
              aria-label="Ürün veya firma ara"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Oversize t-shirt, 3 iplik hoodie, denim..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-10 pr-3 text-sm text-brand-navy placeholder:text-slate-400 focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Firma Tipi */}
          <div className="relative sm:col-span-1 lg:col-span-3">
            <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              id="hero-type"
              name="type"
              value={companyType}
              onChange={(e) => setCompanyType(e.target.value)}
              aria-label="Firma Tipi"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-9 pr-3 text-sm font-medium text-brand-navy focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">Tüm Tipler</option>
              {COMPANY_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.shortLabel}
                </option>
              ))}
            </select>
          </div>

          {/* Bölge */}
          <div className="relative sm:col-span-1 lg:col-span-3">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <select
              id="hero-district"
              name="district"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              aria-label="İstanbul Bölgesi"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-9 pr-3 text-sm font-medium text-brand-navy focus:border-brand-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="">Tüm Semtler</option>
              {ISTANBUL_DISTRICTS.map((dist) => (
                <option key={dist.name} value={dist.name}>
                  {dist.name}
                </option>
              ))}
            </select>
          </div>

          {/* Ara Butonu */}
          <div className="sm:col-span-2 lg:col-span-2">
            <button
              type="submit"
              className="flex h-full w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-primary-hover"
            >
              <Search className="h-4 w-4" />
              <span>Bul</span>
            </button>
          </div>
        </div>
      </form>

      {/* Hızlı Filtre Etiketleri */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs font-medium text-blue-200/80">
          Popüler aramalar:
        </span>
        {QUICK_FILTERS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              window.dispatchEvent(new Event('topdanbul:nav-start'));
              router.push(item.href);
            }}
            className="rounded-full border border-blue-400/30 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-50 backdrop-blur-sm transition-colors hover:bg-white/20"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
