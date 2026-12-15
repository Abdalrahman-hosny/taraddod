import { db } from "./db";

import type { Product, Variant } from "./types";

export type { Product, Variant } from "./types";

type ProductRow = {
  id: number;
  slug: string;
  name: string;
  latin: string;
  brand: string;
  category: string;
  category_name: string;
  tagline: string;
  description: string;
  specs: string;
  art: string;
  photo: string;
  accent: string;
  price: number;
  compare_price: number | null;
  badge: string | null;
  active: number;
  stock: number | null;
  rating: number | null;
  review_count: number | null;
};

const PRODUCT_SELECT = `
  SELECT p.*, c.name AS category_name,
         (SELECT COALESCE(SUM(v.stock), 0) FROM variants v WHERE v.product_id = p.id) AS stock,
         (SELECT ROUND(AVG(r.rating), 1) FROM reviews r WHERE r.product_id = p.id) AS rating,
         (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id) AS review_count
    FROM products p JOIN categories c ON c.slug = p.category
`;

function hydrate(row: ProductRow): Product {
  const variants = db
    .prepare("SELECT id, sku, label, swatch, price_delta AS priceDelta, stock FROM variants WHERE product_id = ? ORDER BY id")
    .all(row.id) as Variant[];
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    latin: row.latin,
    brand: row.brand,
    category: row.category,
    categoryName: row.category_name,
    tagline: row.tagline,
    description: row.description,
    specs: JSON.parse(row.specs) as [string, string][],
    art: row.art,
    photo: row.photo || `/products/${row.slug}.jpg`,
    accent: row.accent,
    price: row.price,
    comparePrice: row.compare_price,
    badge: row.badge,
    active: row.active,
    stock: row.stock ?? 0,
    rating: row.rating ?? 0,
    reviewCount: row.review_count ?? 0,
    variants,
  };
}

export type CatalogQuery = {
  q?: string;
  category?: string;
  brand?: string;
  max?: number;
  sort?: string;
  page?: number;
  perPage?: number;
  includeInactive?: boolean;
};

export function listProducts(query: CatalogQuery = {}) {
  const where: string[] = [];
  const params: Record<string, unknown> = {};

  if (!query.includeInactive) where.push("p.active = 1");
  if (query.category) {
    where.push("p.category = @category");
    params.category = query.category;
  }
  if (query.brand) {
    where.push("p.brand = @brand");
    params.brand = query.brand;
  }
  if (query.q) {
    where.push("(p.name LIKE @q OR p.latin LIKE @q OR p.brand LIKE @q OR p.tagline LIKE @q)");
    params.q = `%${query.q}%`;
  }
  if (query.max && query.max > 0) {
    where.push("p.price <= @max");
    params.max = query.max;
  }

  const sortMap: Record<string, string> = {
    newest: "p.id DESC",
    "price-asc": "p.price ASC",
    "price-desc": "p.price DESC",
    rating: "rating DESC, p.id DESC",
    popular: "review_count DESC, rating DESC",
  };
  const orderBy = sortMap[query.sort ?? "newest"] ?? sortMap.newest;

  const perPage = Math.min(Math.max(query.perPage ?? 9, 1), 24);
  const page = Math.max(query.page ?? 1, 1);
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const total = (db.prepare(`SELECT COUNT(*) AS c FROM products p ${whereSql}`).get(params) as { c: number }).c;

  const rows = db
    .prepare(`${PRODUCT_SELECT} ${whereSql} ORDER BY ${orderBy} LIMIT @limit OFFSET @offset`)
    .all({ ...params, limit: perPage, offset: (page - 1) * perPage }) as ProductRow[];

  return { items: rows.map(hydrate), total, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export function getProductBySlug(slug: string): Product | null {
  const row = db.prepare(`${PRODUCT_SELECT} WHERE p.slug = ?`).get(slug) as ProductRow | undefined;
  return row ? hydrate(row) : null;
}

export function getProductById(id: number): Product | null {
  const row = db.prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(id) as ProductRow | undefined;
  return row ? hydrate(row) : null;
}

export function getCategories() {
  return db
    .prepare(
      `SELECT c.slug, c.name, c.tagline, c.sort,
              (SELECT COUNT(*) FROM products p WHERE p.category = c.slug AND p.active = 1) AS count,
              (SELECT p.photo FROM products p WHERE p.category = c.slug AND p.active = 1 ORDER BY p.id LIMIT 1) AS photo
         FROM categories c ORDER BY c.sort`
    )
    .all() as { slug: string; name: string; tagline: string; sort: number; count: number; photo: string | null }[];
}

export function getBrands(): string[] {
  return (db.prepare("SELECT DISTINCT brand FROM products WHERE active = 1 ORDER BY brand").all() as { brand: string }[]).map(
    (row) => row.brand
  );
}

export function getRelatedProducts(product: Product, limit = 3): Product[] {
  const rows = db
    .prepare(`${PRODUCT_SELECT} WHERE p.active = 1 AND p.category = ? AND p.id != ? ORDER BY p.id LIMIT ?`)
    .all(product.category, product.id, limit) as ProductRow[];
  if (rows.length < limit) {
    const extra = db
      .prepare(`${PRODUCT_SELECT} WHERE p.active = 1 AND p.id != ? ORDER BY p.id DESC LIMIT ?`)
      .all(product.id, limit) as ProductRow[];
    for (const row of extra) {
      if (rows.length >= limit) break;
      if (!rows.some((existing) => existing.id === row.id)) rows.push(row);
    }
  }
  return rows.map(hydrate);
}

export function getReviews(productId: number) {
  return db
    .prepare(
      `SELECT r.id, r.rating, r.body, r.created_at AS createdAt, u.name AS author
         FROM reviews r JOIN users u ON u.id = r.user_id
        WHERE r.product_id = ? ORDER BY r.created_at DESC`
    )
    .all(productId) as { id: number; rating: number; body: string; createdAt: string; author: string }[];
}

export function getBestSellers(limit = 4): Product[] {
  const rows = db
    .prepare(
      `${PRODUCT_SELECT} WHERE p.active = 1
        ORDER BY (SELECT COALESCE(SUM(oi.qty), 0) FROM order_items oi WHERE oi.product_slug = p.slug) DESC, review_count DESC
        LIMIT ?`
    )
    .all(limit) as ProductRow[];
  return rows.map(hydrate);
}

export function getNewArrivals(limit = 4): Product[] {
  const rows = db.prepare(`${PRODUCT_SELECT} WHERE p.active = 1 ORDER BY p.id DESC LIMIT ?`).all(limit) as ProductRow[];
  return rows.map(hydrate);
}
