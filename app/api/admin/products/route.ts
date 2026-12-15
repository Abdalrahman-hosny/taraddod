import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { listProducts } from "@/lib/catalog";
import { requireAdmin, fail, sameOrigin } from "@/lib/http";
import { productInputSchema, variantInputSchema, fieldErrors } from "@/lib/validation";
import { z } from "zod";

export const dynamic = "force-dynamic";

const createSchema = productInputSchema.extend({
  variants: z.array(variantInputSchema).min(1).max(6),
});

export async function GET(request: NextRequest) {
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;
  const params = request.nextUrl.searchParams;
  const result = listProducts({
    q: params.get("q") ?? undefined,
    category: params.get("category") ?? undefined,
    includeInactive: true,
    perPage: 24,
    page: params.get("page") ? Number(params.get("page")) : 1,
  });
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return fail("طلب غير مسموح", 403);
  const auth = await requireAdmin();
  if ("response" in auth) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return fail("تحقق من بيانات المنتج", 422, { fields: fieldErrors(parsed.error) });

  const baseSlug = (parsed.data.latin || parsed.data.name)
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40) || `product-${Date.now()}`;
  let slug = baseSlug;
  let suffix = 1;
  while (db.prepare("SELECT 1 FROM products WHERE slug = ?").get(slug)) {
    slug = `${baseSlug}-${suffix++}`;
  }

  const run = db.transaction(() => {
    const info = db
      .prepare(
        `INSERT INTO products (slug, name, latin, brand, category, tagline, description, specs, art, accent, price, compare_price, badge, active)
         VALUES (@slug, @name, @latin, @brand, @category, @tagline, @description, '[]', @art, @accent, @price, @comparePrice, @badge, @active)`
      )
      .run({
        slug,
        name: parsed.data.name,
        latin: parsed.data.latin,
        brand: parsed.data.brand,
        category: parsed.data.category,
        tagline: parsed.data.tagline,
        description: parsed.data.description,
        art: parsed.data.art,
        accent: parsed.data.accent,
        price: parsed.data.price,
        comparePrice: parsed.data.comparePrice ?? null,
        badge: parsed.data.badge ?? null,
        active: parsed.data.active,
      });
    const productId = Number(info.lastInsertRowid);
    const insertVariant = db.prepare(
      "INSERT INTO variants (product_id, sku, label, swatch, price_delta, stock) VALUES (?, ?, ?, ?, ?, ?)"
    );
    parsed.data.variants.forEach((variant, index) => {
      insertVariant.run(
        productId,
        `${slug.replace(/-/g, "").toUpperCase()}-${String(index + 1).padStart(2, "0")}`,
        variant.label,
        variant.swatch ?? null,
        variant.priceDelta,
        variant.stock
      );
    });
    return productId;
  });

  const id = run();
  return NextResponse.json({ id, slug }, { status: 201 });
}
