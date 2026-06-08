import { NextResponse } from "next/server";

type RateLimitOptions = {
  limit: number;
  windowMs: number;
  now?: number;
};

type RateLimitBucket = {
  count: number;
  resetAt: number;
};

const rateLimitGlobal = globalThis as unknown as {
  campusCompassRateLimits?: Map<string, RateLimitBucket>;
};

function getStore() {
  if (!rateLimitGlobal.campusCompassRateLimits) {
    rateLimitGlobal.campusCompassRateLimits = new Map();
  }

  return rateLimitGlobal.campusCompassRateLimits;
}

export function resetRateLimits() {
  getStore().clear();
}

export function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwardedFor || request.headers.get("x-real-ip") || "local";
}

export function checkRateLimit(key: string, options: RateLimitOptions) {
  const now = options.now ?? Date.now();
  const store = getStore();
  const current = store.get(key);

  if (!current || current.resetAt <= now) {
    const resetAt = now + options.windowMs;
    store.set(key, { count: 1, resetAt });
    return { ok: true, remaining: options.limit - 1, retryAfterSeconds: 0, resetAt };
  }

  if (current.count >= options.limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
      resetAt: current.resetAt
    };
  }

  current.count += 1;
  store.set(key, current);
  return {
    ok: true,
    remaining: options.limit - current.count,
    retryAfterSeconds: 0,
    resetAt: current.resetAt
  };
}

export function rateLimitResponse(retryAfterSeconds: number) {
  return NextResponse.json(
    { error: "Too many requests. Please wait before trying again." },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds)
      }
    }
  );
}

export function enforceRateLimit(request: Request, namespace: string, options: RateLimitOptions) {
  const result = checkRateLimit(`${namespace}:${getClientIp(request)}`, options);
  return result.ok ? null : rateLimitResponse(result.retryAfterSeconds);
}
