/** All money is stored as integer piastres (1 EGP = 100). */
export const CURRENCY = "ج.م";
export const FREE_SHIPPING_THRESHOLD = 400000; // 4,000 EGP
export const SHIPPING_RATES = { standard: 6000, express: 12000 } as const;

export function formatEGP(piastres: number): string {
  const value = piastres / 100;
  const formatted = new Intl.NumberFormat("en-EG", {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
  return `${formatted} ${CURRENCY}`;
}

export function shippingFor(method: "standard" | "express", subtotal: number): number {
  if (method === "standard" && subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
  return SHIPPING_RATES[method];
}
