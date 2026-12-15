import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureCart, loadCart } from "@/lib/cart";
import { getSessionUser } from "@/lib/auth";
import { fail, sameOrigin } from "@/lib/http";
import { addToCartSchema, fieldErrors } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const body = await request.json().catch(() => null);
  const parsed = addToCartSchema.safeParse(body);
  if (!parsed.success) return fail("بيانات غير صحيحة", 422, { fields: fieldErrors(parsed.error) });

  const variant = db
    .prepare(
      `SELECT v.id, v.stock, p.active FROM variants v JOIN products p ON p.id = v.product_id WHERE v.id = ?`
    )
    .get(parsed.data.variantId) as { id: number; stock: number; active: number } | undefined;
  if (!variant || !variant.active) return fail("المنتج غير متاح", 404);
  if (variant.stock <= 0) return fail("المنتج خلص من المخزن", 409);

  const cartId = await ensureCart();
  const existing = db
    .prepare("SELECT id, qty FROM cart_items WHERE cart_id = ? AND variant_id = ?")
    .get(cartId, variant.id) as { id: number; qty: number } | undefined;
  const nextQty = Math.min((existing?.qty ?? 0) + parsed.data.qty, variant.stock, 10);

  if (existing) {
    db.prepare("UPDATE cart_items SET qty = ? WHERE id = ?").run(nextQty, existing.id);
  } else {
    db.prepare("INSERT INTO cart_items (cart_id, variant_id, qty) VALUES (?, ?, ?)").run(cartId, variant.id, nextQty);
  }
  db.prepare("UPDATE carts SET updated_at = datetime('now') WHERE id = ?").run(cartId);

  const user = await getSessionUser();
  return NextResponse.json({ cart: loadCart(user?.id ?? null, cartId) }, { status: 201 });
}
