import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/http";
import { adminStats } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  return NextResponse.json(adminStats());
}
