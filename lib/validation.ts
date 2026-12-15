import { z } from "zod";
import { ORDER_STATUSES } from "./orders";

const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9]{9,15}$/, "رقم تليفون غير صحيح (أرقام فقط، ٩ إلى ١٥ رقم)");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "الاسم قصير جدًا").max(60),
  email: z.string().trim().email("بريد إلكتروني غير صحيح"),
  phone,
  password: z.string().min(8, "كلمة المرور ٨ أحرف على الأقل").max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email("بريد إلكتروني غير صحيح"),
  password: z.string().min(1, "اكتب كلمة المرور"),
});

export const addToCartSchema = z.object({
  variantId: z.coerce.number().int().positive(),
  qty: z.coerce.number().int().min(1).max(10).default(1),
});

export const updateCartSchema = z.object({
  qty: z.coerce.number().int().min(0).max(10),
});

export const couponSchema = z.object({
  code: z.string().trim().min(3).max(24),
});

export const cardSchema = z.object({
  number: z
    .string()
    .transform((value) => value.replace(/\s+/g, ""))
    .refine((value) => /^[0-9]{13,19}$/.test(value), "رقم كارت غير صحيح"),
  expiry: z.string().regex(/^(0[1-9]|1[0-2])\/[0-9]{2}$/, "تاريخ الانتهاء بالشكل MM/YY"),
  cvv: z.string().regex(/^[0-9]{3,4}$/, "CVV غير صحيح"),
  holder: z.string().trim().min(3, "اسم حامل الكارت مطلوب").max(60),
});

export const checkoutSchema = z.object({
  name: z.string().trim().min(2, "الاسم مطلوب").max(60),
  email: z.string().trim().email("بريد إلكتروني غير صحيح"),
  phone,
  governorate: z.string().trim().min(2, "المحافظة مطلوبة").max(40),
  city: z.string().trim().min(2, "المدينة مطلوبة").max(60),
  address: z.string().trim().min(8, "العنوان بالتفصيل مطلوب").max(240),
  notes: z.string().trim().max(300).optional().default(""),
  shippingMethod: z.enum(["standard", "express"]),
  card: cardSchema,
});

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  body: z.string().trim().min(4, "اكتب رأيك في سطرين").max(400),
});

export const wishlistSchema = z.object({ productId: z.coerce.number().int().positive() });

export const productInputSchema = z.object({
  name: z.string().trim().min(2).max(80),
  latin: z.string().trim().max(80).optional().default(""),
  brand: z.string().trim().min(1).max(40),
  category: z.string().trim().min(1).max(40),
  tagline: z.string().trim().min(4).max(120),
  description: z.string().trim().min(10).max(2000),
  price: z.coerce.number().int().min(100).max(100000000),
  comparePrice: z.coerce.number().int().min(0).max(100000000).optional().nullable(),
  art: z.string().trim().default("headphones"),
  accent: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).default("#d8ff3e"),
  badge: z.string().trim().max(24).optional().nullable(),
  active: z.coerce.number().int().min(0).max(1).default(1),
});

export const variantInputSchema = z.object({
  label: z.string().trim().min(1).max(40),
  stock: z.coerce.number().int().min(0).max(100000),
  priceDelta: z.coerce.number().int().min(0).max(10000000).default(0),
  swatch: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional()
    .nullable(),
});

export const adminCouponSchema = z.object({
  code: z.string().trim().min(3).max(24).regex(/^[A-Z0-9_-]+$/, "حروف إنجليزية كبيرة وأرقام فقط"),
  kind: z.enum(["percent", "fixed"]),
  value: z.coerce.number().int().min(1),
  minSubtotal: z.coerce.number().int().min(0).default(0),
  maxUses: z.coerce.number().int().min(0).nullable().optional(),
  expiresAt: z.string().trim().max(10).optional().nullable(),
  active: z.coerce.number().int().min(0).max(1).default(1),
});

export const orderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  note: z.string().trim().max(200).optional().default(""),
});

export const stockSchema = z.object({ stock: z.coerce.number().int().min(0).max(100000) });

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
