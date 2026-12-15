import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/http";
import { listOrdersForAdmin } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const params = request.nextUrl.searchParams;
  const orders = listOrdersForAdmin({
    status: params.get("status") ?? undefined,
    q: params.get("q") ?? undefined,
    limit: params.get("limit") ? Number(params.get("limit")) : 50,
  });
  return NextResponse.json(orders);
}
