import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureCart, loadCart, validateCoupon } from "@/lib/cart";
import { getSessionUser } from "@/lib/auth";
import { fail, sameOrigin } from "@/lib/http";
import { couponSchema, fieldErrors } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const body = await request.json().catch(() => null);
  const parsed = couponSchema.safeParse(body);
  if (!parsed.success) return fail("اكتب كود صحيح", 422, { fields: fieldErrors(parsed.error) });

  const cartId = await ensureCart();
  const user = await getSessionUser();
  const cart = loadCart(user?.id ?? null, cartId);
  if (!cart.lines.length) return fail("ضيف منتجات للسلة الأول", 400);

  const check = validateCoupon(parsed.data.code, cart.subtotal);
  if (!check.ok) return fail(check.error ?? "الكود غير صالح", 422);

  db.prepare("UPDATE carts SET coupon = ?, updated_at = datetime('now') WHERE id = ?").run(check.coupon!.code, cartId);
  return NextResponse.json({ cart: loadCart(user?.id ?? null, cartId) });
}

export async function DELETE(request: NextRequest) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const cartId = await ensureCart();
  db.prepare("UPDATE carts SET coupon = NULL WHERE id = ?").run(cartId);
  const user = await getSessionUser();
  return NextResponse.json({ cart: loadCart(user?.id ?? null, cartId) });
}
