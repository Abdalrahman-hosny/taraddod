import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "./db";
import { shippingFor } from "./money";
import { getSessionUser } from "./auth";

export const CART_COOKIE = "td_cart";

import type { CartLine, CartView, CouponState } from "./types";

export type { CartLine, CartView, CouponState } from "./types";

type CartRow = { id: string; user_id: number | null; coupon: string | null };

export function findCart(userId?: number | null, cartId?: string | null): CartRow | null {
  if (userId) {
    const byUser = db.prepare("SELECT id, user_id, coupon FROM carts WHERE user_id = ?").get(userId) as CartRow | undefined;
    if (byUser) return byUser;
  }
  if (cartId) {
    const byId = db.prepare("SELECT id, user_id, coupon FROM carts WHERE id = ?").get(cartId) as CartRow | undefined;
    if (byId) return byId;
  }
  return null;
}

export function validateCoupon(code: string, subtotal: number): { ok: boolean; error?: string; coupon?: CouponState } {
  const row = db
    .prepare("SELECT code, kind, value, min_subtotal, max_uses, used_count, expires_at, active FROM coupons WHERE code = ?")
    .get(code.trim().toUpperCase()) as
    | { code: string; kind: "percent" | "fixed"; value: number; min_subtotal: number; max_uses: number | null; used_count: number; expires_at: string | null; active: number }
    | undefined;
  if (!row || !row.active) return { ok: false, error: "الكود غير موجود أو موقوف" };
  if (row.expires_at && row.expires_at < new Date().toISOString().slice(0, 10)) return { ok: false, error: "الكود انتهت صلاحيته" };
  if (row.max_uses !== null && row.used_count >= row.max_uses) return { ok: false, error: "الكود استنفد عدد استخداماته" };
  if (subtotal < row.min_subtotal) {
    return { ok: false, error: `الكود يعمل على طلبات من ${(row.min_subtotal / 100).toLocaleString("en-EG")} ج.م وأكثر` };
  }
  return { ok: true, coupon: { code: row.code, kind: row.kind, value: row.value, minSubtotal: row.min_subtotal } };
}

export function discountFor(coupon: CouponState, subtotal: number): number {
  if (!coupon) return 0;
  if (coupon.kind === "percent") return Math.round((subtotal * coupon.value) / 100);
  return Math.min(coupon.value, subtotal);
}

export function loadCart(userId?: number | null, cartId?: string | null): CartView {
  const cart = findCart(userId, cartId);
  if (!cart) {
    return {
      id: null,
      lines: [],
      count: 0,
      subtotal: 0,
      discount: 0,
      coupon: null,
      couponError: null,
      shippingEstimate: 0,
      total: 0,
    };
  }

  const lines = db
    .prepare(
      `SELECT ci.id AS itemId, v.id AS variantId, p.id AS productId, p.slug, p.name, p.latin,
              v.label AS variantLabel, v.sku, p.art, p.photo, p.accent,
              p.price + v.price_delta AS unitPrice, ci.qty, v.stock,
              (p.price + v.price_delta) * ci.qty AS lineTotal
         FROM cart_items ci
         JOIN variants v ON v.id = ci.variant_id
         JOIN products p ON p.id = v.product_id
        WHERE ci.cart_id = ?
        ORDER BY ci.id`
    )
    .all(cart.id) as CartLine[];

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  let coupon: CouponState = null;
  let couponError: string | null = null;
  if (cart.coupon) {
    const check = validateCoupon(cart.coupon, subtotal);
    if (check.ok && check.coupon) coupon = check.coupon;
    else couponError = check.error ?? "الكود غير صالح";
  }
  const discount = discountFor(coupon, subtotal);
  const shippingEstimate = lines.length ? shippingFor("standard", subtotal) : 0;

  return {
    id: cart.id,
    lines,
    count: lines.reduce((sum, line) => sum + line.qty, 0),
    subtotal,
    discount,
    coupon,
    couponError,
    shippingEstimate,
    total: Math.max(0, subtotal - discount) + shippingEstimate,
  };
}

export async function getCartView(): Promise<CartView> {
  const [jar, user] = await Promise.all([cookies(), getSessionUser()]);
  return loadCart(user?.id ?? null, jar.get(CART_COOKIE)?.value ?? null);
}

export async function getCartCount(): Promise<number> {
  const cart = await getCartView();
  return cart.count;
}

export function getOrCreateCart(userId: number | null, cartId: string | null): string {
  const existing = findCart(userId, cartId);
  if (existing) {
    if (userId && !existing.user_id) db.prepare("UPDATE carts SET user_id = ? WHERE id = ?").run(userId, existing.id);
    return existing.id;
  }
  const id = randomUUID();
  db.prepare("INSERT INTO carts (id, user_id) VALUES (?, ?)").run(id, userId);
  return id;
}

/** Called on login/register: moves a guest cart onto the account. */
export function mergeGuestCart(userId: number, guestCartId: string | null) {
  if (!guestCartId) {
    getOrCreateCart(userId, null);
    return;
  }
  const guest = db.prepare("SELECT id, user_id FROM carts WHERE id = ?").get(guestCartId) as { id: string; user_id: number | null } | undefined;
  if (!guest || guest.user_id) {
    getOrCreateCart(userId, null);
    return;
  }
  const owned = db.prepare("SELECT id FROM carts WHERE user_id = ?").get(userId) as { id: string } | undefined;
  if (!owned) {
    db.prepare("UPDATE carts SET user_id = ? WHERE id = ?").run(userId, guest.id);
    return;
  }
  const items = db.prepare("SELECT variant_id, qty FROM cart_items WHERE cart_id = ?").all(guest.id) as { variant_id: number; qty: number }[];
  for (const item of items) {
    db.prepare(
      `INSERT INTO cart_items (cart_id, variant_id, qty) VALUES (?, ?, ?)
       ON CONFLICT (cart_id, variant_id) DO UPDATE SET qty = MIN(qty + excluded.qty, 99)`
    ).run(owned.id, item.variant_id, item.qty);
  }
  db.prepare("DELETE FROM carts WHERE id = ?").run(guest.id);
}

const cartCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
  maxAge: 90 * 24 * 60 * 60,
};

/** Route-handler helper: returns the caller's cart, creating it and setting the cookie if needed. */
export async function ensureCart(): Promise<string> {
  const [jar, user] = await Promise.all([cookies(), getSessionUser()]);
  const cookieCart = jar.get(CART_COOKIE)?.value ?? null;
  const id = getOrCreateCart(user?.id ?? null, cookieCart);
  if (cookieCart !== id) jar.set(CART_COOKIE, id, cartCookieOptions);
  return id;
}
