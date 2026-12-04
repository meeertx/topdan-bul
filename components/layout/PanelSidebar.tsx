'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Building2,
  ClipboardList,
  Compass,
  Factory,
  FilePlus2,
  FileText,
  Heart,
  LayoutDashboard,
  Loader2,
  Send,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types/database';

export interface PanelSidebarProps {
  fullName: string;
  subtitle: string;
  role: UserRole;
  isAuthenticated: boolean;
}

interface NavItem {
  href: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const BUYER_NAV_ITEMS: readonly NavItem[] = [
  {
    href: '/panel/musteri',
    label: 'Müşteri Dashboard',
    description: 'Genel özet ve son teklifler',
    icon: LayoutDashboard,
  },
  {
    href: '/panel/taleplerim',
    label: 'Taleplerim & Teklifler',
    description: 'Gelen fiyatları karşılaştır',
    icon: ClipboardList,
  },
  {
    href: '/talep-olustur',
    label: 'Yeni Talep Oluştur',
    description: 'Ücretsiz RFQ ilanı aç',
    icon: FilePlus2,
  },
  {
    href: '/panel/favoriler',
    label: 'Favori Üreticilerim',
    description: 'Kaydettiğin atölyeler',
    icon: Heart,
  },
  {
    href: '/kesfet',
    label: 'Üreticileri Keşfet',
    description: 'Merter & İstanbul rehberi',
    icon: Compass,
  },
];

const SUPPLIER_NAV_ITEMS: readonly NavItem[] = [
  {
    href: '/panel/uretici',
    label: 'Üretici Dashboard',
    description: 'Tıklamalar ve vitrin özeti',
    icon: LayoutDashboard,
  },
  {
    href: '/panel/firmam',
    label: 'Mağaza & Atölye Vitrinim',
    description: 'Profil, etiketler ve galeri',
    icon: Building2,
  },
  {
    href: '/panel/tekliflerim',
    label: 'Verdiğim Teklifler',
    description: 'Teklif onay durumları',
    icon: Send,
  },
  {
    href: '/talepler',
    label: 'Açık Talepler Pazarı',
    description: 'Yeni müşterilere teklif ver',
    icon: FileText,
  },
  {
    href: '/panel/favoriler',
    label: 'Favorilerim',
    description: 'Kaydettiğin tedarikçiler',
    icon: Heart,
  },
];

export function PanelSidebar({
  fullName,
  subtitle,
  role,
  isAuthenticated,
}: PanelSidebarProps) {
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);

  React.useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const isSupplierPath =
    pathname.startsWith('/panel/uretici') ||
    pathname.startsWith('/panel/firmam') ||
    pathname.startsWith('/panel/tekliflerim');

  const effectiveView: 'buyer' | 'supplier' = isAuthenticated
    ? role === 'supplier' || (role === 'admin' && isSupplierPath)
      ? 'supplier'
      : 'buyer'
    : isSupplierPath
    ? 'supplier'
    : 'buyer';

  const navItems =
    effectiveView === 'supplier' ? SUPPLIER_NAV_ITEMS : BUYER_NAV_ITEMS;

  const isItemActive = (item: NavItem): boolean =>
    pathname === item.href || pathname.startsWith(`${item.href}/`);

  const roleBadgeLabel =
    role === 'admin'
      ? 'Yönetici Hesabı'
      : effectiveView === 'supplier'
      ? 'Üretici / Toptancı Hesabı'
      : 'Marka / Müşteri Hesabı';

  return (
    <>
      {/* Mobil / Tablet Yatay Kaydırılabilir Sekmeler */}
      <div className="w-full min-w-0 lg:hidden">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item);
            const pending = pendingHref === item.href && !active;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  if (!active) setPendingHref(item.href);
                }}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-bold shadow-sm transition-all duration-150 active:scale-[0.97]',
                  active
                    ? 'border-brand-primary bg-brand-primary text-white'
                    : pending
                    ? 'border-brand-primary/50 bg-brand-soft text-brand-primary'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-brand-soft hover:text-brand-primary'
                )}
              >
                {pending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-primary" />
                ) : (
                  <Icon
                    className={cn(
                      'h-3.5 w-3.5',
                      active ? 'text-white' : 'text-brand-primary'
                    )}
                  />
                )}
                <span>{item.label}</span>
              </Link>
            );
          })}

          {role === 'admin' && (
            <Link
              href="/admin/hizli-ekle"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-blue-200 bg-brand-soft px-3.5 py-2 text-xs font-bold text-brand-corporate shadow-sm"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-brand-primary" />
              <span>Saha Yönetimi</span>
            </Link>
          )}
        </div>
      </div>

      {/* Masaüstü Geniş & Aktif Vurgulu Sol Menü */}
      <aside className="hidden lg:block w-72 shrink-0">
        <div className="sticky top-20 rounded-2xl border border-slate-200 bg-white p-4 shadow-card space-y-4">
          <div className="rounded-xl bg-brand-navy p-4 text-white">
            <p className="font-display text-sm font-bold truncate">{fullName}</p>
            <p className="text-xs text-slate-300 truncate mt-0.5">{subtitle}</p>
            <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-brand-primary/30 border border-blue-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-blue-100">
              {effectiveView === 'supplier' ? (
                <Factory className="h-3 w-3 text-sky-300" />
              ) : (
                <ShoppingBag className="h-3 w-3 text-sky-300" />
              )}
              {roleBadgeLabel}
            </span>
          </div>

          <nav className="space-y-1.5" aria-label="Panel Navigasyonu">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isItemActive(item);
              const pending = pendingHref === item.href && !active;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    if (!active) setPendingHref(item.href);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'group flex items-start gap-3 rounded-xl border px-3.5 py-2.5 transition-all duration-150 active:scale-[0.98]',
                    active
                      ? 'border-brand-primary/30 border-l-4 border-l-brand-primary bg-brand-soft text-brand-primary shadow-sm'
                      : pending
                      ? 'border-brand-primary/40 bg-brand-soft/75 text-brand-primary'
                      : 'border-transparent text-slate-700 hover:border-slate-200 hover:bg-slate-50 hover:text-brand-navy'
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
                      active
                        ? 'bg-brand-primary text-white'
                        : pending
                        ? 'bg-brand-primary/15 text-brand-primary'
                        : 'bg-slate-100 text-slate-500 group-hover:bg-brand-soft group-hover:text-brand-primary'
                    )}
                  >
                    {pending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Icon className="h-4 w-4" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={cn(
                        'block text-sm leading-tight',
                        active || pending
                          ? 'font-bold text-brand-corporate'
                          : 'font-semibold'
                      )}
                    >
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-slate-500 truncate">
                      {pending ? 'Açılıyor...' : item.description}
                    </span>
                  </span>
                </Link>
              );
            })}
          </nav>

          {role === 'admin' && (
            <div className="pt-2 border-t border-slate-100 space-y-1.5">
              <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Kurucu Araçları
              </p>
              <Link
                href="/panel/uretici"
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <Factory className="h-4 w-4 text-brand-primary" />
                Üretici Paneli
              </Link>
              <Link
                href="/panel/musteri"
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <ShoppingBag className="h-4 w-4 text-brand-primary" />
                Müşteri Paneli
              </Link>
              <Link
                href="/admin/hizli-ekle"
                className="flex items-center gap-2.5 rounded-xl border border-blue-200 bg-brand-soft px-3.5 py-2.5 text-xs font-bold text-brand-corporate transition-colors hover:bg-blue-100"
              >
                <ShieldCheck className="h-4 w-4 text-brand-primary" />
                <span>Sahadan Hızlı Firma Ekle</span>
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
