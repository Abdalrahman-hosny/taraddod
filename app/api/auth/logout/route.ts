import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { destroySession, SESSION_COOKIE } from "@/lib/auth";
import { sameOrigin } from "@/lib/http";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "طلب غير مسموح" }, { status: 403 });
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (token) destroySession(token);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  return response;
}
