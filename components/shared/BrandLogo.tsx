import * as React from 'react';
import { cn } from '@/lib/utils';

export interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'dark';
  showSlogan?: boolean;
  iconOnly?: boolean;
  className?: string;
}

const SIZE_CONFIG = {
  sm: {
    icon: 30,
    text: 'text-lg',
    slogan: 'text-[10px]',
    gap: 'gap-2',
  },
  md: {
    icon: 38,
    text: 'text-xl',
    slogan: 'text-[11px]',
    gap: 'gap-2.5',
  },
  lg: {
    icon: 48,
    text: 'text-2xl sm:text-3xl',
    slogan: 'text-xs',
    gap: 'gap-3',
  },
} as const;

export function BrandLogo({
  size = 'md',
  variant = 'light',
  showSlogan = false,
  iconOnly = false,
  className,
}: BrandLogoProps) {
  const cfg = SIZE_CONFIG[size];
  const gradientId = React.useId();

  return (
    <span className={cn('inline-flex items-center select-none', cfg.gap, className)}>
      {/* Kumaş rulosu & birbirine kenetlenen B2B halka formunda stilize "T" monogramı */}
      <svg
        width={cfg.icon}
        height={cfg.icon}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient
            id={`${gradientId}-bg`}
            x1="4"
            y1="4"
            x2="44"
            y2="44"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient
            id={`${gradientId}-accent`}
            x1="10"
            y1="12"
            x2="38"
            y2="36"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#DBEAFE" />
          </linearGradient>
        </defs>

        {/* Ana yuvarlatılmış kurumsal zemin */}
        <rect
          x="2"
          y="2"
          width="44"
          height="44"
          rx="12"
          fill={`url(#${gradientId}-bg)`}
        />

        {/* İç kenar ışıltısı */}
        <rect
          x="3"
          y="3"
          width="42"
          height="42"
          rx="11"
          stroke="#93C5FD"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />

        {/* Kumaş rulosu üst şeridi (T'nin üst kolu) */}
        <rect
          x="10.5"
          y="12"
          width="27"
          height="6.5"
          rx="3.25"
          fill={`url(#${gradientId}-accent)`}
        />

        {/* Rulo sarım halkası vurgusu (sağ uç) */}
        <circle
          cx="34.25"
          cy="15.25"
          r="2"
          fill="#1E3A8A"
        />

        {/* T'nin gövdesi + birbirine kenetlenen B2B bağlantı halkaları */}
        <path
          d="M21 18.5H27V33.5C27 35.1569 25.6569 36.5 24 36.5C22.3431 36.5 21 35.1569 21 33.5V18.5Z"
          fill="#FFFFFF"
        />

        {/* Kenetlenen iki stilize bağlantı yayı (Alıcı <-> Üretici köprüsü) */}
        <path
          d="M14 25.5C14 23.0147 16.0147 21 18.5 21H21V24.2H18.5C17.782 24.2 17.2 24.782 17.2 25.5C17.2 26.218 17.782 26.8 18.5 26.8H21V30H18.5C16.0147 30 14 27.9853 14 25.5Z"
          fill="#93C5FD"
        />
        <path
          d="M34 29.5C34 31.9853 31.9853 34 29.5 34H27V30.8H29.5C30.218 30.8 30.8 30.218 30.8 29.5C30.8 28.782 30.218 28.2 29.5 28.2H27V25H29.5C31.9853 25 34 27.0147 34 29.5Z"
          fill="#BFDBFE"
        />
      </svg>

      {!iconOnly && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-display tracking-tight flex items-baseline',
              cfg.text
            )}
          >
            <span
              className={cn(
                'font-bold',
                variant === 'dark' ? 'text-white' : 'text-[#0F172A]'
              )}
            >
              Topdan
            </span>
            <span
              className={cn(
                'font-extrabold',
                variant === 'dark' ? 'text-[#60A5FA]' : 'text-[#2563EB]'
              )}
            >
              Bul
            </span>
          </span>
          {showSlogan && (
            <span
              className={cn(
                'mt-0.5 font-medium tracking-normal',
                cfg.slogan,
                variant === 'dark' ? 'text-slate-300' : 'text-slate-500'
              )}
            >
              Üreticiyi Bul, Doğrudan Bağlan.
            </span>
          )}
        </span>
      )}
    </span>
  );
}
