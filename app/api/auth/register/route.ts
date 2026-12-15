import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { registerUser, createSession, findUserByEmail, sessionCookieOptions, SESSION_COOKIE } from "@/lib/auth";
import { mergeGuestCart, CART_COOKIE } from "@/lib/cart";
import { fail, sameOrigin } from "@/lib/http";
import { registerSchema, fieldErrors } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const body = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return fail("تحقق من البيانات", 422, { fields: fieldErrors(parsed.error) });
  if (findUserByEmail(parsed.data.email)) return fail("البريد الإلكتروني مستخدم بالفعل", 409);

  const user = registerUser(parsed.data);
  const session = createSession(user.id);
  mergeGuestCart(user.id, request.cookies.get(CART_COOKIE)?.value ?? null);

  const response = NextResponse.json({ user }, { status: 201 });
  response.cookies.set(SESSION_COOKIE, session.token, sessionCookieOptions);
  return response;
}
