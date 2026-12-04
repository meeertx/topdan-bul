import { headers } from 'next/headers';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();
let lastCleanupAt = Date.now();

function cleanupExpired(now: number): void {
  if (now - lastCleanupAt < 60_000 && store.size < 2000) return;
  lastCleanupAt = now;
  store.forEach((entry, key) => {
    if (entry.resetAt <= now) {
      store.delete(key);
    }
  });
}

export function getClientIdentifier(): string {
  try {
    const h = headers();
    const forwarded = h.get('x-forwarded-for');
    if (forwarded) {
      return forwarded.split(',')[0].trim();
    }
    return h.get('x-real-ip')?.trim() || 'local';
  } catch {
    return 'local';
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

export interface RateLimitParams {
  key: string;
  limit: number;
  windowMs: number;
}

function getUpstashConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (
    !url ||
    !token ||
    !url.startsWith('https://') ||
    url.includes('your-upstash') ||
    token.includes('your-upstash')
  ) {
    return null;
  }
  return { url: url.replace(/\/+$/, ''), token };
}

export function isDistributedRateLimitEnabled(): boolean {
  return getUpstashConfig() !== null;
}

/**
 * Yerel bellek içi sabit pencere hız sınırlayıcı (geliştirme ortamı ve Redis fallback).
 */
export function checkRateLimit(params: RateLimitParams): RateLimitResult {
  const now = Date.now();
  cleanupExpired(now);

  const existing = store.get(params.key);
  if (!existing || existing.resetAt <= now) {
    store.set(params.key, {
      count: 1,
      resetAt: now + params.windowMs,
    });
    return {
      allowed: true,
      remaining: Math.max(0, params.limit - 1),
      retryAfterSec: Math.ceil(params.windowMs / 1000),
    };
  }

  if (existing.count >= params.limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, params.limit - existing.count),
    retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

/**
 * Dağıtık hız sınırlayıcı: UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN
 * tanımlıysa Vercel Serverless instance'ları arasında ortak Redis sayacı kullanır,
 * değilse veya ağ erişimi geçici kesilirse otomatik olarak bellek içi sınırlayıcıya düşer.
 */
export async function checkDistributedRateLimit(
  params: RateLimitParams
): Promise<RateLimitResult> {
  const upstash = getUpstashConfig();
  if (!upstash) {
    return checkRateLimit(params);
  }

  const redisKey = `topdanbul:rl:${params.key}`;

  try {
    const response = await fetch(`${upstash.url}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${upstash.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([
        ['INCR', redisKey],
        ['PTTL', redisKey],
      ]),
      cache: 'no-store',
      signal: AbortSignal.timeout(2000),
    });

    if (!response.ok) {
      return checkRateLimit(params);
    }

    const results = (await response.json()) as Array<{
      result?: number;
      error?: string;
    }>;

    const count = Number(results[0]?.result ?? 0);
    let ttlMs = Number(results[1]?.result ?? -1);

    if (!Number.isFinite(count) || count <= 0) {
      return checkRateLimit(params);
    }

    // İlk istekte veya TTL atanmamış anahtarda pencere süresini ayarla
    if (count === 1 || ttlMs <= 0) {
      ttlMs = params.windowMs;
      await fetch(`${upstash.url}/pipeline`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${upstash.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify([['PEXPIRE', redisKey, String(params.windowMs)]]),
        cache: 'no-store',
        signal: AbortSignal.timeout(1500),
      }).catch(() => undefined);
    }

    const retryAfterSec = Math.max(1, Math.ceil(ttlMs / 1000));
    if (count > params.limit) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSec,
      };
    }

    return {
      allowed: true,
      remaining: Math.max(0, params.limit - count),
      retryAfterSec,
    };
  } catch {
    return checkRateLimit(params);
  }
}

export function clearRateLimitStore(): void {
  store.clear();
}
