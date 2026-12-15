import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireUser, fail, sameOrigin } from "@/lib/http";
import { reviewSchema, fieldErrors } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const auth = await requireUser();
  if ("response" in auth) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) return fail("تحقق من التقييم", 422, { fields: fieldErrors(parsed.error) });

  const productId = Number(body?.productId);
  if (!Number.isInteger(productId)) return fail("منتج غير صحيح", 400);
  const product = db.prepare("SELECT id FROM products WHERE id = ? AND active = 1").get(productId);
  if (!product) return fail("المنتج غير موجود", 404);

  db.prepare(
    `INSERT INTO reviews (product_id, user_id, rating, body) VALUES (?, ?, ?, ?)
     ON CONFLICT (product_id, user_id) DO UPDATE SET rating = excluded.rating, body = excluded.body, created_at = datetime('now')`
  ).run(productId, auth.user.id, parsed.data.rating, parsed.data.body);

  return NextResponse.json({ ok: true }, { status: 201 });
}
