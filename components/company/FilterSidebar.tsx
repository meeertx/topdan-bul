'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  BadgeCheck,
  Filter,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  COMPANY_TYPES,
  ISTANBUL_DISTRICTS,
  MAIN_CATEGORIES,
  MOQ_RANGES,
} from '@/lib/constants';
import { cn } from '@/lib/utils';

export interface FilterSidebarProps {
  totalResults: number;
}

export function FilterSidebar({ totalResults }: FilterSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();

  const currentQuery = searchParams.get('q') ?? '';
  const currentType = searchParams.get('type') ?? '';
  const currentCategory = searchParams.get('category') ?? '';
  const currentDistrict = searchParams.get('district') ?? '';
  const rawMoq = Number(searchParams.get('maxMoq') ?? '0');
  const currentMaxMoq = Number.isFinite(rawMoq) && rawMoq > 0 ? rawMoq : 0;
  const currentVerified = searchParams.get('verified') === 'true';

  const [searchInput, setSearchInput] = React.useState(currentQuery);

  React.useEffect(() => {
    setSearchInput(currentQuery);
  }, [currentQuery]);

  const activeFilterCount = [
    currentQuery,
    currentType,
    currentCategory,
    currentDistrict,
    currentMaxMoq > 0 ? String(currentMaxMoq) : '',
    currentVerified ? '1' : '',
  ].filter(Boolean).length;

  function updateParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === '0' || value === 'false') {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete('page');
    const queryStr = params.toString();
    window.dispatchEvent(new Event('topdanbul:nav-start'));
    startTransition(() => {
      router.push(queryStr ? `/kesfet?${queryStr}` : '/kesfet', { scroll: false });
    });
  }

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateParam('q', searchInput.trim() || null);
    setMobileOpen(false);
  }

  function handleResetAll() {
    const viewParam = searchParams.get('view');
    setSearchInput('');
    window.dispatchEvent(new Event('topdanbul:nav-start'));
    startTransition(() => {
      router.push(viewParam ? `/kesfet?view=${viewParam}` : '/kesfet', {
        scroll: false,
      });
    });
    setMobileOpen(false);
  }

  function renderFilterBody(prefix: 'mobile' | 'desktop') {
    return (
      <div className="space-y-6">
        {/* Metin Arama */}
        <form onSubmit={handleSearchSubmit} className="space-y-2">
          <label htmlFor={`${prefix}-filter-q`} className="b2b-label">
            Kelime ile Ara
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id={`${prefix}-filter-q`}
              name="q"
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Hoodie, 3 iplik, denim, firma..."
              className="b2b-input pl-9 pr-20"
            />
            {searchInput.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  updateParam('q', null);
                }}
                aria-label="Aramayı temizle"
                className="absolute right-12 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md bg-brand-primary px-2.5 py-1 text-xs font-semibold text-white hover:bg-brand-primary-hover"
            >
              Ara
            </button>
          </div>
        </form>

        {/* Sadece Onaylı Firmalar */}
        <div className="rounded-xl border border-blue-100 bg-brand-soft/60 p-3.5">
          <label
            htmlFor={`${prefix}-filter-verified`}
            className="flex cursor-pointer items-center justify-between gap-3"
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-brand-corporate">
              <BadgeCheck className="h-4 w-4 text-[#0284C7]" />
              Sadece Onaylı Firmalar
            </span>
            <input
              id={`${prefix}-filter-verified`}
              name="verified"
              type="checkbox"
              checked={currentVerified}
              onChange={(e) =>
                updateParam('verified', e.target.checked ? 'true' : null)
              }
              className="h-4 w-4 rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
            />
          </label>
          <p className="mt-1 text-[11px] text-slate-500">
            Sahada ziyaret edilip doğrulanan atölye ve toptancılar.
          </p>
        </div>

        {/* Firma Tipi */}
        <div>
          <h3 className="b2b-label">Firma Tipi</h3>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => updateParam('type', null)}
              className={cn(
                'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors',
                !currentType
                  ? 'bg-brand-primary text-white font-semibold'
                  : 'text-slate-600 hover:bg-slate-100'
              )}
            >
              <span>Tüm Firma Tipleri</span>
            </button>
            {COMPANY_TYPES.map((item) => {
              const active = currentType === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => updateParam('type', active ? null : item.value)}
                  className={cn(
                    'flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors',
                    active
                      ? 'bg-brand-primary text-white font-semibold'
                      : 'text-slate-600 hover:bg-slate-100'
                  )}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Kategori */}
        <div>
          <label htmlFor={`${prefix}-filter-category`} className="b2b-label">
            Uzmanlık Kategorisi
          </label>
          <select
            id={`${prefix}-filter-category`}
            name="category"
            value={currentCategory}
            onChange={(e) => updateParam('category', e.target.value || null)}
            className="b2b-input"
          >
            <option value="">Tüm Kategoriler</option>
            {MAIN_CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Maksimum MOQ (Düşük Adet Filtresi) */}
        <div>
          <label htmlFor={`${prefix}-filter-moq`} className="b2b-label">
            Maksimum Minimum Sipariş (MOQ)
          </label>
          <select
            id={`${prefix}-filter-moq`}
            name="maxMoq"
            value={String(currentMaxMoq)}
            onChange={(e) => updateParam('maxMoq', e.target.value)}
            className="b2b-input"
          >
            {MOQ_RANGES.map((range) => (
              <option key={range.value} value={String(range.value)}>
                {range.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-slate-500">
            Yeni marka kuruyorsanız 50 veya 100 adet altını seçin.
          </p>
        </div>

        {/* İstanbul Tekstil Semti */}
        <div>
          <h3 className="b2b-label">Tekstil Bölgesi / Semt</h3>
          <div className="flex flex-wrap gap-1.5">
            {ISTANBUL_DISTRICTS.map((dist) => {
              const active = currentDistrict === dist.name;
              return (
                <button
                  key={dist.name}
                  type="button"
                  onClick={() => updateParam('district', active ? null : dist.name)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
                    active
                      ? 'border-brand-primary bg-brand-primary text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-brand-soft hover:text-brand-corporate'
                  )}
                >
                  {dist.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filtreleri Sıfırla */}
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={handleResetAll}
            className="btn-secondary w-full text-red-600 hover:bg-red-50 hover:border-red-200"
          >
            <RotateCcw className="h-4 w-4" />
            Filtreleri Temizle ({activeFilterCount})
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      {/* Mobil / Tablet Filtre Tetikleme Barı */}
      <div className="flex w-full items-center justify-between gap-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-brand-navy shadow-sm"
        >
          <SlidersHorizontal className="h-4 w-4 text-brand-primary" />
          <span>Filtrele</span>
          {activeFilterCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1.5 text-[11px] font-bold text-white">
              {activeFilterCount}
            </span>
          )}
        </button>
        <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">
          {totalResults} firma bulundu
        </span>
      </div>

      {/* Mobil Çekmece (Drawer) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative ml-auto flex h-[100dvh] w-full max-w-sm flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div className="flex items-center gap-2 font-display text-base font-bold text-brand-navy">
                <Filter className="h-4 w-4 text-brand-primary" />
                <span>Filtreler</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Filtre panelini kapat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              {renderFilterBody('mobile')}
            </div>
            <div className="border-t border-slate-200 p-4 pb-safe">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="btn-primary w-full"
              >
                {totalResults} Sonucu Göster
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Masaüstü Sabit Sol Panel */}
      <aside className="hidden lg:block w-72 shrink-0">
        <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center gap-2 font-display text-base font-bold text-brand-navy">
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
              ) : (
                <Filter className="h-4 w-4 text-brand-primary" />
              )}
              <span>{isPending ? 'Güncelleniyor...' : 'Filtrele'}</span>
            </div>
            <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-bold text-brand-corporate">
              {totalResults} Firma
            </span>
          </div>
          {renderFilterBody('desktop')}
        </div>
      </aside>
    </>
  );
}
