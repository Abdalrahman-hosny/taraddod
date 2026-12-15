import { randomInt } from "node:crypto";
import { db } from "./db";
import { discountFor, loadCart, validateCoupon } from "./cart";
import { shippingFor } from "./money";
import { ALLOWED_TRANSITIONS, ORDER_STATUSES, STATUS_LABELS, type OrderStatus } from "./types";

export type ShippingDetails = {
  name: string;
  email: string;
  phone: string;
  governorate: string;
  city: string;
  address: string;
  notes?: string;
};

export type OrderRow = {
  id: number;
  number: string;
  user_id: number | null;
  name: string;
  email: string;
  phone: string;
  governorate: string;
  city: string;
  address: string;
  notes: string;
  shipping_method: "standard" | "express";
  shipping_fee: number;
  subtotal: number;
  discount: number;
  total: number;
  coupon_code: string | null;
  status: OrderStatus;
  payment_ref: string | null;
  card_last4: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderItemRow = {
  id: number;
  product_slug: string;
  product_name: string;
  variant_label: string;
  sku: string;
  unit_price: number;
  qty: number;
  line_total: number;
};

export type OrderEvent = { id: number; status: string; note: string; created_at: string };

export { ORDER_STATUSES, STATUS_LABELS, ALLOWED_TRANSITIONS } from "./types";
export type { OrderStatus } from "./types";

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_TRANSITIONS[from]?.includes(to) ?? false;
}

function makeOrderNumber(): string {
  const stamp = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const candidate = `TD-${stamp}-${randomInt(1000, 9999)}`;
    const exists = db.prepare("SELECT 1 FROM orders WHERE number = ?").get(candidate);
    if (!exists) return candidate;
  }
  return `TD-${stamp}-${Date.now().toString().slice(-5)}`;
}

export type CreateOrderResult =
  | { ok: true; number: string; total: number }
  | { ok: false; status: number; error: string };

export function createOrder(input: {
  userId: number | null;
  cartId: string | null;
  shipping: ShippingDetails;
  shippingMethod: "standard" | "express";
  cardLast4: string;
}): CreateOrderResult {
  const cart = loadCart(input.userId, input.cartId);
  if (!cart.id || cart.lines.length === 0) {
    return { ok: false, status: 400, error: "السلة فاضية" };
  }

  const oversold = cart.lines.find((line) => line.qty > line.stock);
  if (oversold) {
    return { ok: false, status: 409, error: `الكمية المطلوبة من «${oversold.name}» أكبر من المتاح (${oversold.stock})` };
  }

  const run = db.transaction((): CreateOrderResult => {
    // Re-read inside the transaction so two checkouts cannot oversell the same variant.
    const fresh = db
      .prepare(
        `SELECT ci.variant_id AS variantId, ci.qty, v.stock, v.sku, v.label, p.name, p.slug, p.price + v.price_delta AS unitPrice
           FROM cart_items ci JOIN variants v ON v.id = ci.variant_id JOIN products p ON p.id = v.product_id
          WHERE ci.cart_id = ?`
      )
      .all(cart.id) as { variantId: number; qty: number; stock: number; sku: string; label: string; name: string; slug: string; unitPrice: number }[];

    for (const line of fresh) {
      if (line.qty > line.stock) {
        return { ok: false, status: 409, error: `الكمية المطلوبة من «${line.name}» أكبر من المتاح (${line.stock})` } as const;
      }
    }

    const subtotal = fresh.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
    let couponCode: string | null = null;
    let discount = 0;
    if (cart.coupon) {
      const check = validateCoupon(cart.coupon.code, subtotal);
      if (check.ok && check.coupon) {
        couponCode = check.coupon.code;
        discount = discountFor(check.coupon, subtotal);
      }
    }
    const shippingFee = shippingFor(input.shippingMethod, subtotal);
    const total = Math.max(0, subtotal - discount) + shippingFee;
    const number = makeOrderNumber();

    const info = db
      .prepare(
        `INSERT INTO orders (number, user_id, name, email, phone, governorate, city, address, notes,
                             shipping_method, shipping_fee, subtotal, discount, total, coupon_code,
                             status, payment_ref, card_last4)
         VALUES (@number, @userId, @name, @email, @phone, @governorate, @city, @address, @notes,
                 @shippingMethod, @shippingFee, @subtotal, @discount, @total, @couponCode,
                 'pending', @paymentRef, @cardLast4)`
      )
      .run({
        number,
        userId: input.userId,
        name: input.shipping.name,
        email: input.shipping.email,
        phone: input.shipping.phone,
        governorate: input.shipping.governorate,
        city: input.shipping.city,
        address: input.shipping.address,
        notes: input.shipping.notes ?? "",
        shippingMethod: input.shippingMethod,
        shippingFee,
        subtotal,
        discount,
        total,
        couponCode,
        paymentRef: `SIM-${randomInt(100000, 999999)}`,
        cardLast4: input.cardLast4,
      });
    const orderId = Number(info.lastInsertRowid);

    const insertItem = db.prepare(
      `INSERT INTO order_items (order_id, variant_id, product_slug, product_name, variant_label, sku, unit_price, qty, line_total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const decrement = db.prepare("UPDATE variants SET stock = stock - ? WHERE id = ? AND stock >= ?");
    for (const line of fresh) {
      const changed = decrement.run(line.qty, line.variantId, line.qty);
      if (changed.changes !== 1) {
        throw new Error(`stock race on variant ${line.variantId}`);
      }
      insertItem.run(orderId, line.variantId, line.slug, line.name, line.label, line.sku, line.unitPrice, line.qty, line.unitPrice * line.qty);
    }

    if (couponCode) {
      db.prepare("UPDATE coupons SET used_count = used_count + 1 WHERE code = ?").run(couponCode);
    }

    db.prepare("INSERT INTO order_events (order_id, status, note) VALUES (?, 'pending', ?)").run(
      orderId,
      "تم إنشاء الطلب واستلام الدفع التجريبي"
    );
    db.prepare("DELETE FROM cart_items WHERE cart_id = ?").run(cart.id);
    db.prepare("UPDATE carts SET coupon = NULL, updated_at = datetime('now') WHERE id = ?").run(cart.id);

    return { ok: true, number, total };
  });

  try {
    return run();
  } catch {
    return { ok: false, status: 409, error: "حصل تعارض في المخزون، حدّث السلة وجرب تاني" };
  }
}

export function getOrderByNumber(number: string): { order: OrderRow; items: OrderItemRow[]; events: OrderEvent[] } | null {
  const order = db.prepare("SELECT * FROM orders WHERE number = ?").get(number.trim().toUpperCase()) as OrderRow | undefined;
  if (!order) return null;
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id").all(order.id) as OrderItemRow[];
  const events = db.prepare("SELECT id, status, note, created_at FROM order_events WHERE order_id = ? ORDER BY id").all(order.id) as OrderEvent[];
  return { order, items, events };
}

export function listOrdersForUser(userId: number) {
  return db
    .prepare(
      `SELECT o.*, (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
         FROM orders o WHERE o.user_id = ? ORDER BY o.id DESC`
    )
    .all(userId) as (OrderRow & { item_count: number })[];
}

export function listOrdersForAdmin(filters: { status?: string; q?: string; limit?: number } = {}) {
  const where: string[] = [];
  const params: Record<string, unknown> = {};
  if (filters.status && ORDER_STATUSES.includes(filters.status as OrderStatus)) {
    where.push("status = @status");
    params.status = filters.status;
  }
  if (filters.q) {
    where.push("(number LIKE @q OR name LIKE @q OR phone LIKE @q OR email LIKE @q)");
    params.q = `%${filters.q}%`;
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  return db
    .prepare(
      `SELECT o.*, (SELECT COALESCE(SUM(oi.qty),0) FROM order_items oi WHERE oi.order_id = o.id) AS units
         FROM orders o ${whereSql} ORDER BY o.id DESC LIMIT @limit`
    )
    .all({ ...params, limit: Math.min(filters.limit ?? 50, 200) }) as (OrderRow & { units: number })[];
}

export function updateOrderStatus(orderId: number, next: OrderStatus, note = ""): { ok: boolean; error?: string } {
  const order = db.prepare("SELECT id, status FROM orders WHERE id = ?").get(orderId) as { id: number; status: OrderStatus } | undefined;
  if (!order) return { ok: false, error: "الطلب غير موجود" };
  if (!canTransition(order.status, next)) return { ok: false, error: `لا يمكن الانتقال من «${STATUS_LABELS[order.status]}» إلى «${STATUS_LABELS[next]}»` };

  const run = db.transaction(() => {
    if (next === "cancelled") {
      const items = db.prepare("SELECT variant_id, qty FROM order_items WHERE order_id = ?").all(orderId) as { variant_id: number | null; qty: number }[];
      for (const item of items) {
        if (item.variant_id) db.prepare("UPDATE variants SET stock = stock + ? WHERE id = ?").run(item.qty, item.variant_id);
      }
    }
    db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(next, orderId);
    db.prepare("INSERT INTO order_events (order_id, status, note) VALUES (?, ?, ?)").run(orderId, next, note);
  });
  run();
  return { ok: true };
}

export function adminStats() {
  const revenue = db
    .prepare("SELECT COALESCE(SUM(total), 0) AS total, COUNT(*) AS orders FROM orders WHERE status != 'cancelled'")
    .get() as { total: number; orders: number };
  const last30 = db
    .prepare("SELECT COALESCE(SUM(total), 0) AS total, COUNT(*) AS orders FROM orders WHERE status != 'cancelled' AND created_at >= datetime('now', '-30 days')")
    .get() as { total: number; orders: number };
  const byStatus = db.prepare("SELECT status, COUNT(*) AS count FROM orders GROUP BY status").all() as { status: string; count: number }[];
  const lowStock = db
    .prepare(
      `SELECT v.id, v.sku, v.label, v.stock, p.name, p.slug FROM variants v JOIN products p ON p.id = v.product_id
        WHERE v.stock <= 6 ORDER BY v.stock ASC LIMIT 6`
    )
    .all() as { id: number; sku: string; label: string; stock: number; name: string; slug: string }[];
  const topProducts = db
    .prepare(
      `SELECT oi.product_name AS name, SUM(oi.qty) AS units, SUM(oi.line_total) AS revenue
         FROM order_items oi JOIN orders o ON o.id = oi.order_id
        WHERE o.status != 'cancelled'
        GROUP BY oi.product_slug ORDER BY units DESC LIMIT 5`
    )
    .all() as { name: string; units: number; revenue: number }[];
  const daily = db
    .prepare(
      `SELECT substr(created_at, 1, 10) AS day, SUM(total) AS revenue, COUNT(*) AS orders
         FROM orders WHERE status != 'cancelled' AND created_at >= datetime('now', '-13 days')
        GROUP BY day ORDER BY day`
    )
    .all() as { day: string; revenue: number; orders: number }[];
  const customers = (db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'customer'").get() as { c: number }).c;

  return { revenue, last30, byStatus, lowStock, topProducts, daily, customers };
}
