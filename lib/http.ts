import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSessionUser, type SessionUser } from "./auth";

export function fail(message: string, status = 400, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export function ok<T extends object>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

/**
 * Defence in depth on top of SameSite=Lax cookies: a browser mutation must come
 * from this host. Requests without an Origin header (curl, server-to-server,
 * the test suite) still need a valid session cookie.
 */
export function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export async function requireUser(): Promise<{ user: SessionUser } | { response: NextResponse }> {
  const user = await getSessionUser();
  if (!user) return { response: fail("لازم تسجّل الدخول الأول", 401) };
  return { user };
}

export async function requireAdmin(): Promise<{ user: SessionUser } | { response: NextResponse }> {
  const user = await getSessionUser();
  if (!user) return { response: fail("لازم تسجّل الدخول الأول", 401) };
  if (user.role !== "admin") return { response: fail("الصفحة دي للإدارة فقط", 403) };
  return { user };
}

const buckets = new Map<string, { count: number; resetAt: number }>();

/** Small in-memory throttle for login attempts. Not a substitute for a WAF. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= limit) return false;
  bucket.count += 1;
  return true;
}
