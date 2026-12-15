import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin, fail, sameOrigin } from "@/lib/http";
import { productInputSchema, fieldErrors } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

const patchSchema = productInputSchema.partial().extend({
  variants: z
    .array(
      z.object({
        id: z.coerce.number().int().positive(),
        label: z.string().trim().min(1).max(40),
        stock: z.coerce.number().int().min(0).max(100000),
        priceDelta: z.coerce.number().int().min(0).max(10000000),
      })
    )
    .max(6)
    .optional(),
});

export async function PATCH(request: NextRequest, ctx: Ctx) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const { id } = await ctx.params;
  const productId = Number(id);
  const existing = db.prepare("SELECT id FROM products WHERE id = ?").get(productId) as { id: number } | undefined;
  if (!existing) return fail("المنتج غير موجود", 404);

  const body = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) return fail("تحقق من البيانات", 422, { fields: fieldErrors(parsed.error) });

  const data = parsed.data;
  const run = db.transaction(() => {
    const fields: string[] = [];
    const params: Record<string, unknown> = { id: productId };
    const map: Record<string, string> = {
      name: "name", latin: "latin", brand: "brand", category: "category", tagline: "tagline",
      description: "description", price: "price", art: "art", accent: "accent", active: "active",
    };
    for (const [key, column] of Object.entries(map)) {
      const value = (data as Record<string, unknown>)[key];
      if (value !== undefined) {
        fields.push(`${column} = @${key}`);
        params[key] = value;
      }
    }
    if (data.comparePrice !== undefined) {
      fields.push("compare_price = @comparePrice");
      params.comparePrice = data.comparePrice;
    }
    if (data.badge !== undefined) {
      fields.push("badge = @badge");
      params.badge = data.badge;
    }
    if (fields.length) db.prepare(`UPDATE products SET ${fields.join(", ")} WHERE id = @id`).run(params);

    if (data.variants) {
      const update = db.prepare("UPDATE variants SET label = ?, stock = ?, price_delta = ? WHERE id = ? AND product_id = ?");
      for (const variant of data.variants) {
        update.run(variant.label, variant.stock, variant.priceDelta, variant.id, productId);
      }
    }
  });
  run();

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: NextRequest, ctx: Ctx) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const { id } = await ctx.params;
  const productId = Number(id);
  // Archive instead of hard delete so old orders keep their history.
  const info = db.prepare("UPDATE products SET active = 0 WHERE id = ?").run(productId);
  if (info.changes === 0) return fail("المنتج غير موجود", 404);
  return NextResponse.json({ ok: true, archived: true });
}
