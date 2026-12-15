import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { requireAdmin, fail, sameOrigin } from "@/lib/http";
import { updateOrderStatus } from "@/lib/orders";
import { orderStatusSchema, fieldErrors } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, ctx: Ctx) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const { id } = await ctx.params;
  const orderId = Number(id);
  const body = await request.json().catch(() => null);
  const parsed = orderStatusSchema.safeParse(body);
  if (!parsed.success) return fail("حالة غير صحيحة", 422, { fields: fieldErrors(parsed.error) });

  const result = updateOrderStatus(orderId, parsed.data.status, parsed.data.note);
  if (!result.ok) return fail(result.error ?? "تعذّر تحديث الطلب", 409);
  return NextResponse.json({ ok: true });
}
