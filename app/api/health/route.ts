import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const products = (db.prepare("SELECT COUNT(*) AS c FROM products").get() as { c: number }).c;
  return NextResponse.json({ ok: true, products, time: new Date().toISOString() });
}
