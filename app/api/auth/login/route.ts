import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { authenticate, createSession, sessionCookieOptions, SESSION_COOKIE } from "@/lib/auth";
import { mergeGuestCart, CART_COOKIE } from "@/lib/cart";
import { fail, rateLimit, sameOrigin } from "@/lib/http";
import { loginSchema, fieldErrors } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`login:${ip}`, 10, 60_000)) return fail("محاولات كثيرة، استنى دقيقة وجرب تاني", 429);

  const body = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return fail("تحقق من البيانات", 422, { fields: fieldErrors(parsed.error) });

  const user = authenticate(parsed.data.email, parsed.data.password);
  if (!user) return fail("البريد أو كلمة المرور غير صحيحة", 401);

  const session = createSession(user.id);
  mergeGuestCart(user.id, request.cookies.get(CART_COOKIE)?.value ?? null);

  const response = NextResponse.json({ user });
  response.cookies.set(SESSION_COOKIE, session.token, sessionCookieOptions);
  return response;
}
