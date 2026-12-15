import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { listProducts } from "@/lib/catalog";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const result = listProducts({
    q: params.get("q") ?? undefined,
    category: params.get("category") ?? undefined,
    brand: params.get("brand") ?? undefined,
    max: params.get("max") ? Number(params.get("max")) : undefined,
    sort: params.get("sort") ?? undefined,
    page: params.get("page") ? Number(params.get("page")) : 1,
    perPage: params.get("perPage") ? Number(params.get("perPage")) : 9,
  });
  return NextResponse.json({
    ...result,
    items: result.items.map((product) => ({
      slug: product.slug,
      name: product.name,
      latin: product.latin,
      price: product.price,
      comparePrice: product.comparePrice,
      rating: product.rating,
      stock: product.stock,
      category: product.category,
    })),
  });
}
