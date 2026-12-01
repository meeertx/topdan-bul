import { cookies } from 'next/headers';
import {
  MOCK_ACCOUNTS,
  MOCK_AUTH_COOKIE,
  MOCK_FAVORITE_COMPANIES,
} from '@/lib/mock-data';
import type { Profile } from '@/types/database';

const MOCK_FAVS_COOKIE = 'topdanbul_mock_favs';

export function getMockSessionProfile(): Profile | null {
  try {
    const cookieStore = cookies();
    const raw = cookieStore.get(MOCK_AUTH_COOKIE)?.value;
    if (raw === 'buyer') {
      return MOCK_ACCOUNTS.buyer.profile;
    }
    if (raw === 'supplier') {
      return MOCK_ACCOUNTS.supplier.profile;
    }
    if (raw === 'admin') {
      return MOCK_ACCOUNTS.admin.profile;
    }
    return null;
  } catch {
    return null;
  }
}

export function setMockSessionCookie(role: 'buyer' | 'supplier' | 'admin'): void {
  const cookieStore = cookies();
  cookieStore.set(MOCK_AUTH_COOKIE, role, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearMockSessionCookie(): void {
  const cookieStore = cookies();
  cookieStore.delete(MOCK_AUTH_COOKIE);
}

export function getMockFavoriteIds(): Set<string> {
  try {
    const cookieStore = cookies();
    const raw = cookieStore.get(MOCK_FAVS_COOKIE)?.value;
    if (raw === undefined) {
      return new Set(MOCK_FAVORITE_COMPANIES.map((c) => c.id));
    }
    if (raw === '') {
      return new Set();
    }
    return new Set(raw.split(',').filter(Boolean));
  } catch {
    return new Set(MOCK_FAVORITE_COMPANIES.map((c) => c.id));
  }
}

export function toggleMockFavoriteId(companyId: string): boolean {
  const current = getMockFavoriteIds();
  let isFavorited: boolean;
  if (current.has(companyId)) {
    current.delete(companyId);
    isFavorited = false;
  } else {
    current.add(companyId);
    isFavorited = true;
  }

  const cookieStore = cookies();
  cookieStore.set(MOCK_FAVS_COOKIE, Array.from(current).join(','), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  return isFavorited;
}
