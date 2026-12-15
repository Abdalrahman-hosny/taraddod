import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureCart, loadCart } from "@/lib/cart";
import { getSessionUser } from "@/lib/auth";
import { fail, sameOrigin } from "@/lib/http";
import { updateCartSchema, fieldErrors } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

async function ownedItem(itemId: number, cartId: string) {
  return db
    .prepare(
      `SELECT ci.id, ci.qty, v.stock FROM cart_items ci JOIN variants v ON v.id = ci.variant_id
        WHERE ci.id = ? AND ci.cart_id = ?`
    )
    .get(itemId, cartId) as { id: number; qty: number; stock: number } | undefined;
}

export async function PATCH(request: NextRequest, ctx: Ctx) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const { id } = await ctx.params;
  const itemId = Number(id);
  if (!Number.isInteger(itemId)) return fail("عنصر غير صحيح", 400);

  const body = await request.json().catch(() => null);
  const parsed = updateCartSchema.safeParse(body);
  if (!parsed.success) return fail("بيانات غير صحيحة", 422, { fields: fieldErrors(parsed.error) });

  const cartId = await ensureCart();
  const item = await ownedItem(itemId, cartId);
  if (!item) return fail("العنصر غير موجود في سلتك", 404);

  if (parsed.data.qty === 0) {
    db.prepare("DELETE FROM cart_items WHERE id = ?").run(item.id);
  } else {
    const qty = Math.min(parsed.data.qty, item.stock, 10);
    db.prepare("UPDATE cart_items SET qty = ? WHERE id = ?").run(qty, item.id);
  }
  const user = await getSessionUser();
  return NextResponse.json({ cart: loadCart(user?.id ?? null, cartId) });
}

export async function DELETE(request: NextRequest, ctx: Ctx) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const { id } = await ctx.params;
  const itemId = Number(id);
  const cartId = await ensureCart();
  const item = await ownedItem(itemId, cartId);
  if (!item) return fail("العنصر غير موجود في سلتك", 404);
  db.prepare("DELETE FROM cart_items WHERE id = ?").run(item.id);
  const user = await getSessionUser();
  return NextResponse.json({ cart: loadCart(user?.id ?? null, cartId) });
}
