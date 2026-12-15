import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { ensureCart } from "@/lib/cart";
import { fail, sameOrigin } from "@/lib/http";
import { createOrder, listOrdersForUser } from "@/lib/orders";
import { checkoutSchema, fieldErrors } from "@/lib/validation";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return fail("لازم تسجّل الدخول الأول", 401);
  return NextResponse.json({ orders: listOrdersForUser(user.id) });
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const body = await request.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) return fail("تحقق من بيانات الشحن والدفع", 422, { fields: fieldErrors(parsed.error) });

  const [month, year] = parsed.data.card.expiry.split("/").map(Number);
  const expiryDate = new Date(2000 + year, month, 1);
  if (expiryDate.getTime() < Date.now()) return fail("تاريخ انتهاء الكارت قديم", 422, { fields: { "card.expiry": "الكارت منتهي" } });

  const user = await getSessionUser();
  const cartId = await ensureCart();
  const result = createOrder({
    userId: user?.id ?? null,
    cartId,
    shipping: {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      governorate: parsed.data.governorate,
      city: parsed.data.city,
      address: parsed.data.address,
      notes: parsed.data.notes,
    },
    shippingMethod: parsed.data.shippingMethod,
    cardLast4: parsed.data.card.number.slice(-4),
  });

  if (!result.ok) return fail(result.error, result.status);
  return NextResponse.json({ number: result.number, total: result.total }, { status: 201 });
}
