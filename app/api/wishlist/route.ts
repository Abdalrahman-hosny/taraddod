import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireUser, fail, sameOrigin } from "@/lib/http";
import { wishlistSchema, fieldErrors } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const auth = await requireUser();
  if ("response" in auth) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = wishlistSchema.safeParse(body);
  if (!parsed.success) return fail("منتج غير صحيح", 422, { fields: fieldErrors(parsed.error) });

  const existing = db
    .prepare("SELECT 1 FROM wishlist WHERE user_id = ? AND product_id = ?")
    .get(auth.user.id, parsed.data.productId);
  if (existing) {
    db.prepare("DELETE FROM wishlist WHERE user_id = ? AND product_id = ?").run(auth.user.id, parsed.data.productId);
    return NextResponse.json({ saved: false });
  }
  db.prepare("INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)").run(auth.user.id, parsed.data.productId);
  return NextResponse.json({ saved: true });
}
