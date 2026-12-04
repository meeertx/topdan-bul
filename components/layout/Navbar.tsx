'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Building2,
  ChevronDown,
  Compass,
  FilePlus2,
  FileText,
  Heart,
  HelpCircle,
  Info,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Send,
  ShieldCheck,
  User as UserIcon,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { logoutAction } from '@/actions/auth.actions';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types/database';

export interface NavbarUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
}

interface NavbarProps {
  user: NavbarUser | null;
}

const MAIN_NAV_LINKS = [
  { href: '/kesfet', label: 'Üreticileri Keşfet', icon: Compass },
  { href: '/talepler', label: 'Açık Talepler', icon: FileText },
  { href: '/nasil-calisir', label: 'Nasıl Çalışır?', icon: HelpCircle },
  { href: '/hakkimizda', label: 'Hakkımızda', icon: Info },
] as const;

export function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [loggingOut, setLoggingOut] = React.useState(false);
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  React.useEffect(() => {
    setMenuOpen(false);
    setMobileMenuOpen(false);
    setPendingHref(null);
  }, [pathname]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      const res = await logoutAction();
      if (res.success) {
        toast.success(res.message);
        setMenuOpen(false);
        router.push('/');
        router.refresh();
      } else {
        toast.error(res.message);
      }
    } catch {
      toast.error('Çıkış yapılırken bir hata oluştu.');
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-nav">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Sol: Marka Logosu + Kurumsal Üst Menü */}
        <div className="flex min-w-0 items-center gap-4 sm:gap-6 lg:gap-8">
          <Link
            href="/"
            className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary rounded-lg"
            aria-label="TopdanBul Ana Sayfa"
          >
            <BrandLogo size="md" variant="light" />
          </Link>

          <nav
            className="hidden xl:flex items-center gap-1"
            aria-label="Ana Navigasyon"
          >
            {MAIN_NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              const isPending = pendingHref === item.href && !isActive;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => {
                    if (!isActive) setPendingHref(item.href);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition-all duration-150 active:scale-[0.97]',
                    isActive
                      ? 'bg-brand-soft text-brand-primary'
                      : isPending
                      ? 'bg-brand-soft/80 text-brand-primary ring-1 ring-brand-primary/25'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-brand-navy'
                  )}
                >
                  {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
                  ) : (
                    <Icon className="h-4 w-4" />
                  )}
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sağ: Talep Aç CTA + Kullanıcı Menüsü + Mobil Menü */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <Link
            href="/talep-olustur"
            onClick={() => {
              if (pathname !== '/talep-olustur') setPendingHref('/talep-olustur');
            }}
            className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-brand-primary px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:bg-brand-primary-hover active:scale-[0.97]"
          >
            {pendingHref === '/talep-olustur' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FilePlus2 className="h-4 w-4" />
            )}
            <span>Talep Aç</span>
          </Link>

          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 sm:px-3 py-1.5 text-sm font-semibold text-brand-navy shadow-sm transition-colors hover:border-blue-300 hover:bg-brand-soft/50"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-corporate text-xs font-bold text-white">
                  {user.fullName.charAt(0).toUpperCase()}
                </span>
                <span className="hidden sm:inline max-w-[120px] truncate">
                  {user.fullName}
                </span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-slate-400 transition-transform',
                    menuOpen && 'rotate-180'
                  )}
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl animate-fade-in"
                >
                  <div className="border-b border-slate-100 px-3 py-2.5 mb-1">
                    <p className="text-sm font-bold text-brand-navy truncate">
                      {user.fullName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    <span className="mt-1.5 inline-flex items-center rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand-corporate">
                      {user.role === 'admin'
                        ? 'Yönetici'
                        : user.role === 'supplier'
                        ? 'Üretici / Toptancı'
                        : 'Marka / Müşteri'}
                    </span>
                  </div>

                  <Link
                    href={
                      user.role === 'supplier'
                        ? '/panel/uretici'
                        : '/panel/musteri'
                    }
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-brand-soft hover:text-brand-primary"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    {user.role === 'supplier'
                      ? 'Üretici Dashboard'
                      : 'Müşteri Dashboard'}
                  </Link>

                  {user.role === 'supplier' || user.role === 'admin' ? (
                    <>
                      <Link
                        href="/panel/firmam"
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-brand-soft hover:text-brand-primary"
                      >
                        <Building2 className="h-4 w-4" />
                        Mağaza &amp; Atölye Vitrinim
                      </Link>
                      <Link
                        href="/panel/tekliflerim"
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-brand-soft hover:text-brand-primary"
                      >
                        <Send className="h-4 w-4" />
                        Verdiğim Teklifler
                      </Link>
                    </>
                  ) : (
                    <Link
                      href="/panel/taleplerim"
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-brand-soft hover:text-brand-primary"
                    >
                      <FileText className="h-4 w-4" />
                      Taleplerim &amp; Teklifler
                    </Link>
                  )}

                  <Link
                    href="/panel/favoriler"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-brand-soft hover:text-brand-primary"
                  >
                    <Heart className="h-4 w-4" />
                    Favorilerim
                  </Link>

                  {user.role === 'admin' && (
                    <Link
                      href="/admin/hizli-ekle"
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold text-brand-corporate bg-brand-soft/60 hover:bg-brand-soft mt-1"
                    >
                      <ShieldCheck className="h-4 w-4 text-brand-primary" />
                      Sahadan Hızlı Firma Ekle
                    </Link>
                  )}

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
                  >
                    {loggingOut ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <LogOut className="h-4 w-4" />
                    )}
                    Çıkış Yap
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/giris"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <UserIcon className="h-4 w-4 hidden sm:inline" />
                Giriş Yap
              </Link>
              <Link
                href="/kayit"
                className="hidden sm:inline-flex items-center whitespace-nowrap rounded-lg bg-brand-navy px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-brand-corporate"
              >
                Ücretsiz Katıl
              </Link>
            </div>
          )}

          {/* Mobil / Tablet Menü Butonu */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex xl:hidden items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            aria-label="Menüyü aç/kapat"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobil / Tablet Açılır Menü (Hakkımızda, Nasıl Çalışır vb.) */}
      {mobileMenuOpen && (
        <div className="xl:hidden max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-slate-200 bg-white px-4 py-3 shadow-lg animate-fade-in">
          <nav className="space-y-1" aria-label="Mobil Kurumsal Menü">
            {MAIN_NAV_LINKS.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold',
                    isActive
                      ? 'bg-brand-soft text-brand-primary'
                      : 'text-slate-700 hover:bg-slate-50'
                  )}
                >
                  <Icon className="h-4 w-4 text-brand-primary" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            {!user ? (
              <div className="pt-2 mt-2 border-t border-slate-100 flex gap-2">
                <Link href="/kayit" className="btn-primary flex-1 text-xs">
                  Ücretsiz Katıl
                </Link>
                <Link href="/talep-olustur" className="btn-secondary flex-1 text-xs">
                  Talep Aç
                </Link>
              </div>
            ) : (
              <div className="pt-2 mt-2 border-t border-slate-100 sm:hidden">
                <Link href="/talep-olustur" className="btn-primary w-full text-xs">
                  <FilePlus2 className="h-4 w-4" />
                  Yeni Üretim Talebi Aç
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
