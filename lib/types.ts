/** Pure types + constants. Safe to import from client components (no node APIs). */

export type Variant = {
  id: number;
  sku: string;
  label: string;
  swatch: string | null;
  priceDelta: number;
  stock: number;
};

export type Product = {
  id: number;
  slug: string;
  name: string;
  latin: string;
  brand: string;
  category: string;
  categoryName: string;
  tagline: string;
  description: string;
  specs: [string, string][];
  art: string;
  photo: string;
  accent: string;
  price: number;
  comparePrice: number | null;
  badge: string | null;
  active: number;
  stock: number;
  rating: number;
  reviewCount: number;
  variants: Variant[];
};

export type CartLine = {
  itemId: number;
  variantId: number;
  productId: number;
  slug: string;
  name: string;
  latin: string;
  variantLabel: string;
  sku: string;
  art: string;
  photo: string;
  accent: string;
  unitPrice: number;
  qty: number;
  stock: number;
  lineTotal: number;
};

export type CouponState = { code: string; kind: "percent" | "fixed"; value: number; minSubtotal: number } | null;

export type CartView = {
  id: string | null;
  lines: CartLine[];
  count: number;
  subtotal: number;
  discount: number;
  coupon: CouponState;
  couponError: string | null;
  shippingEstimate: number;
  total: number;
};

export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "قيد المراجعة",
  confirmed: "تم التأكيد",
  shipped: "في الطريق",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export const GOVERNORATES = [
  "القاهرة", "الجيزة", "الإسكندرية", "القليوبية", "الدقهلية", "الشرقية", "الغربية", "المنوفية",
  "البحيرة", "كفر الشيخ", "دمياط", "بورسعيد", "الإسماعيلية", "السويس", "شمال سيناء", "جنوب سيناء",
  "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج", "قنا", "الأقصر", "أسوان", "البحر الأحمر",
  "الوادي الجديد", "مطروح",
];
