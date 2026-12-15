import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin, fail, sameOrigin } from "@/lib/http";

type Ctx = { params: Promise<{ code: string }> };

export async function PATCH(request: NextRequest, ctx: Ctx) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const { code } = await ctx.params;
  const body = (await request.json().catch(() => null)) as { active?: number } | null;
  if (!body || (body.active !== 0 && body.active !== 1)) return fail("قيمة غير صحيحة", 422);
  const info = db.prepare("UPDATE coupons SET active = ? WHERE code = ?").run(body.active, code.toUpperCase());
  if (info.changes === 0) return fail("الكود غير موجود", 404);
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest, ctx: Ctx) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const { code } = await ctx.params;
  const info = db.prepare("DELETE FROM coupons WHERE code = ?").run(code.toUpperCase());
  if (info.changes === 0) return fail("الكود غير موجود", 404);
  return NextResponse.json({ ok: true });
}
