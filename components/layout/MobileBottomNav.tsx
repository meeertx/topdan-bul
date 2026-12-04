'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Compass,
  FileText,
  Heart,
  LayoutDashboard,
  Loader2,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types/database';

interface MobileBottomNavProps {
  isAuthenticated: boolean;
  userRole?: UserRole | null;
}

export function MobileBottomNav({
  isAuthenticated,
  userRole,
}: MobileBottomNavProps) {
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);

  React.useEffect(() => {
    setPendingHref(null);
  }, [pathname]);
  const panelHref = !isAuthenticated
    ? '/giris'
    : userRole === 'supplier'
    ? '/panel/uretici'
    : '/panel/musteri';

  // Firma detay sayfasında Sticky WhatsApp barı ile çakışmayı önlemek için altta ince konumlandırma
  const items = [
    {
      href: '/kesfet',
      matchPath: '/kesfet',
      label: 'Keşfet',
      icon: Compass,
      isCenter: false,
    },
    {
      href: '/talepler',
      matchPath: '/talepler',
      label: 'Talepler',
      icon: FileText,
      isCenter: false,
    },
    {
      href: '/talep-olustur',
      matchPath: '/talep-olustur',
      label: 'Talep Aç',
      icon: Plus,
      isCenter: true,
    },
    {
      href: isAuthenticated ? '/panel/favoriler' : '/giris?next=/panel/favoriler',
      matchPath: '/panel/favoriler',
      label: 'Favoriler',
      icon: Heart,
      isCenter: false,
    },
    {
      href: panelHref,
      matchPath: isAuthenticated ? '/panel' : '/giris',
      label: isAuthenticated ? 'Panel' : 'Giriş',
      icon: LayoutDashboard,
      isCenter: false,
    },
  ];

  return (
    <nav
      aria-label="Mobil Alt Navigasyon"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md shadow-bottom-bar md:hidden pb-safe"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 items-end px-1.5 sm:px-2 pt-1.5">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.matchPath === '/panel'
              ? pathname === '/panel' ||
                (pathname.startsWith('/panel/') &&
                  !pathname.startsWith('/panel/favoriler'))
              : pathname === item.matchPath ||
                pathname.startsWith(`${item.matchPath}/`);

          const isPending = pendingHref === item.href && !isActive;

          if (item.isCenter) {
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => {
                  if (!isActive) setPendingHref(item.href);
                }}
                className="flex min-w-0 flex-col items-center justify-center -mt-5 pb-1"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-primary text-white shadow-lg ring-4 ring-white transition-transform active:scale-90">
                  {isPending ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Icon className="h-6 w-6 stroke-[2.5]" />
                  )}
                </span>
                <span className="mt-1 whitespace-nowrap text-[11px] font-bold text-brand-primary">
                  {item.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => {
                if (!isActive) setPendingHref(item.href);
              }}
              className={cn(
                'flex min-w-0 flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-semibold transition-all active:scale-95',
                isActive || isPending
                  ? 'text-brand-primary'
                  : 'text-slate-500 hover:text-brand-navy'
              )}
            >
              {isPending ? (
                <Loader2 className="h-5 w-5 animate-spin text-brand-primary" />
              ) : (
                <Icon
                  className={cn(
                    'h-5 w-5',
                    isActive && 'stroke-[2.3]'
                  )}
                />
              )}
              <span className="whitespace-nowrap">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
