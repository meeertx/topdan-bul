'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Heart, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { toggleFavoriteAction } from '@/actions/company.actions';
import { cn } from '@/lib/utils';

export interface FavoriteButtonProps {
  companyId: string;
  initialFavorited: boolean;
  isAuthenticated: boolean;
  variant?: 'icon' | 'button';
  className?: string;
}

export function FavoriteButton({
  companyId,
  initialFavorited,
  isAuthenticated,
  variant = 'icon',
  className,
}: FavoriteButtonProps) {
  const router = useRouter();
  const [favorited, setFavorited] = React.useState(initialFavorited);
  const [pending, setPending] = React.useState(false);

  React.useEffect(() => {
    setFavorited(initialFavorited);
  }, [initialFavorited]);

  async function handleToggle(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();

    if (!isAuthenticated) {
      toast.info('Firmaları favorilerinize kaydetmek için giriş yapın.');
      router.push('/giris');
      return;
    }

    if (pending) return;

    const previousState = favorited;
    setFavorited(!previousState);
    setPending(true);

    try {
      const result = await toggleFavoriteAction(companyId);
      if (!result.success) {
        setFavorited(previousState);
        toast.error(result.message);
      } else {
        setFavorited(result.data?.isFavorited ?? !previousState);
        toast.success(result.message);
        router.refresh();
      }
    } catch {
      setFavorited(previousState);
      toast.error('Favori durumu güncellenemedi.');
    } finally {
      setPending(false);
    }
  }

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={handleToggle}
        disabled={pending}
        aria-pressed={favorited}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-60',
          favorited
            ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100'
            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50',
          className
        )}
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Heart
            className={cn(
              'h-4 w-4 transition-colors',
              favorited ? 'fill-red-500 text-red-500' : 'text-slate-500'
            )}
          />
        )}
        <span>{favorited ? 'Favorilerde' : 'Favoriye Ekle'}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={pending}
      aria-label={favorited ? 'Favorilerden çıkar' : 'Favorilere ekle'}
      aria-pressed={favorited}
      className={cn(
        'flex h-9 w-9 items-center justify-center rounded-full border bg-white/95 backdrop-blur-sm shadow-sm transition-all hover:scale-105 disabled:opacity-60',
        favorited
          ? 'border-red-200 text-red-500'
          : 'border-slate-200/80 text-slate-600 hover:text-red-500',
        className
      )}
    >
      {pending ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Heart
          className={cn(
            'h-4 w-4 transition-colors',
            favorited && 'fill-red-500 text-red-500'
          )}
        />
      )}
    </button>
  );
}
