import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin, fail, sameOrigin } from "@/lib/http";
import { adminCouponSchema, fieldErrors } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const coupons = db.prepare("SELECT * FROM coupons ORDER BY code").all();
  return NextResponse.json({ coupons });
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = adminCouponSchema.safeParse(body);
  if (!parsed.success) return fail("تحقق من بيانات الكود", 422, { fields: fieldErrors(parsed.error) });

  const exists = db.prepare("SELECT 1 FROM coupons WHERE code = ?").get(parsed.data.code);
  if (exists) return fail("الكود موجود بالفعل", 409);

  db.prepare(
    `INSERT INTO coupons (code, kind, value, min_subtotal, max_uses, expires_at, active)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    parsed.data.code,
    parsed.data.kind,
    parsed.data.value,
    parsed.data.minSubtotal,
    parsed.data.maxUses ?? null,
    parsed.data.expiresAt || null,
    parsed.data.active
  );
  return NextResponse.json({ ok: true }, { status: 201 });
}
