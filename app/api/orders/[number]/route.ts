import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getOrderByNumber } from "@/lib/orders";

type Ctx = { params: Promise<{ number: string }> };

export async function GET(request: NextRequest, ctx: Ctx) {
  const { number } = await ctx.params;
  const found = getOrderByNumber(number);
  if (!found) return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });

  const user = await getSessionUser();
  const ownsOrder = user && (found.order.user_id === user.id || user.role === "admin");
  if (!ownsOrder) {
    const phone = request.nextUrl.searchParams.get("phone")?.replace(/\D/g, "") ?? "";
    const orderPhone = found.order.phone.replace(/\D/g, "");
    if (!phone || !orderPhone.endsWith(phone.slice(-9))) {
      return NextResponse.json({ error: "رقم التليفون مش مطابق للطلب" }, { status: 403 });
    }
  }

  return NextResponse.json({
    order: {
      number: found.order.number,
      status: found.order.status,
      total: found.order.total,
      subtotal: found.order.subtotal,
      shippingFee: found.order.shipping_fee,
      discount: found.order.discount,
      createdAt: found.order.created_at,
      city: found.order.city,
      governorate: found.order.governorate,
      cardLast4: found.order.card_last4,
    },
    items: found.items.map((item) => ({ name: item.product_name, variant: item.variant_label, qty: item.qty, lineTotal: item.line_total })),
    events: found.events,
  });
}
