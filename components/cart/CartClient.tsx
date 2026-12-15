"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PhotoThumb } from "@/components/photo";
import { QtyStepper } from "@/components/ui";
import { formatEGP, FREE_SHIPPING_THRESHOLD } from "@/lib/money";
import type { CartView } from "@/lib/types";

export function CartClient({ initialCart }: { initialCart: CartView }) {
  const router = useRouter();
  const [cart, setCart] = useState(initialCart);
  const [busy, setBusy] = useState<string | null>(null);
  const [code, setCode] = useState(initialCart.coupon?.code ?? "");
  const [couponError, setCouponError] = useState<string | null>(initialCart.couponError);
  const [flash, setFlash] = useState("");

  async function call(url: string, init: RequestInit, key: string) {
    setBusy(key);
    const response = await fetch(url, init);
    const data = (await response.json().catch(() => ({}))) as { cart?: CartView; error?: string };
    setBusy(null);
    if (!response.ok) {
      setCouponError(data.error ?? "حصلت مشكلة، جرّب تاني");
      return null;
    }
    if (data.cart) setCart(data.cart);
    router.refresh();
    return data;
  }

  async function setQty(itemId: number, qty: number) {
    if (qty === 0) return remove(itemId);
    await call(`/api/cart/items/${itemId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ qty }),
    }, `qty-${itemId}`);
  }

  async function remove(itemId: number) {
    await call(`/api/cart/items/${itemId}`, { method: "DELETE" }, `del-${itemId}`);
  }

  async function applyCoupon(event: React.FormEvent) {
    event.preventDefault();
    setCouponError(null);
    const data = await call("/api/cart/coupon", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    }, "coupon");
    if (data) setFlash("الكود اتطبق ✓");
  }

  async function clearCoupon() {
    await call("/api/cart/coupon", { method: "DELETE" }, "coupon");
    setCode("");
    setFlash("");
  }

  if (!cart.lines.length) {
    return (
      <div className="border border-dashed border-ink/30 p-12 text-center">
        <p className="text-xl font-bold">سلتك فاضية</p>
        <p className="mt-2 text-sm text-mute">ابتدئ من المتجر، وضيف اللي يعجبك، وهتلاقيه هنا.</p>
        <Link href="/shop" className="btn btn-solid mt-6">
          روح للمتجر
        </Link>
      </div>
    );
  }

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - cart.subtotal);
  const progress = Math.min(100, (cart.subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-3">
        <div className="border border-ink/15 bg-card p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="label">
              {remaining > 0 ? `فاضل ${formatEGP(remaining)} وتوصيلك يبقى مجاني` : "توصيلك بقى مجاني ✓"}
            </span>
            <span className="num">{Math.round(progress)}%</span>
          </div>
          <div className="mt-2 h-1.5 bg-ink/10">
            <div className="h-full bg-lime transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>

        {cart.lines.map((line) => (
          <article key={line.itemId} className="flex gap-4 border border-ink/15 bg-card p-3">
            <Link href={`/product/${line.slug}`} className="block">
              <PhotoThumb product={{ name: line.name, photo: line.photo, accent: line.accent }} className="h-24 w-24" />
            </Link>
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link href={`/product/${line.slug}`} className="text-base font-bold hover:underline">
                      {line.name}
                    </Link>
                    <p className="label mt-1">
                      {line.variantLabel} · {line.sku}
                    </p>
                  </div>
                  <p className="num text-sm font-bold">{formatEGP(line.lineTotal)}</p>
                </div>
                {line.qty > line.stock && (
                  <p className="mt-1 text-xs text-red-700">المتاح حاليًا {line.stock} بس، قلّل الكمية.</p>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between">
                <QtyStepper value={line.qty} max={Math.max(1, Math.min(line.stock, 10))} onChange={(next) => setQty(line.itemId, next)} />
                <button
                  type="button"
                  onClick={() => remove(line.itemId)}
                  disabled={busy === `del-${line.itemId}`}
                  className="label border border-ink/20 px-2 py-1 hover:border-ink hover:text-ink"
                >
                  {busy === `del-${line.itemId}` ? "بيشيل…" : "شيل"}
                </button>
              </div>
            </div>
          </article>
        ))}

        <div className="flex items-center justify-between pt-2">
          <Link href="/shop" className="label hover:text-ink">
            ← كمّل تسوق
          </Link>
          <p className="label">{cart.count} قطعة في السلة</p>
        </div>
      </div>

      <aside className="h-fit border border-ink bg-card p-5 lg:sticky lg:top-32">
        <h2 className="text-xl font-bold">ملخص الطلب</h2>

        <form onSubmit={applyCoupon} className="mt-4">
          <label className="field-label" htmlFor="coupon">كود خصم</label>
          <div className="flex gap-2">
            <input
              id="coupon"
              className="field"
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              placeholder="TARADDOD10"
            />
            <button type="submit" className="btn" disabled={busy === "coupon" || !code}>
              {busy === "coupon" ? "…" : "طبّق"}
            </button>
          </div>
          {couponError && <p className="field-error">{couponError}</p>}
          {flash && !couponError && <p className="mt-1 text-xs text-emerald-700">{flash}</p>}
        </form>

        {cart.coupon && (
          <div className="mt-3 flex items-center justify-between border border-ink/15 bg-lime/40 px-3 py-2">
            <span className="label !text-ink">
              {cart.coupon.code} · {cart.coupon.kind === "percent" ? `${cart.coupon.value}%` : formatEGP(cart.coupon.value)}
            </span>
            <button type="button" onClick={clearCoupon} className="label hover:text-ink">
              شيل
            </button>
          </div>
        )}

        <dl className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-mute">المجموع الفرعي</dt>
            <dd className="num">{formatEGP(cart.subtotal)}</dd>
          </div>
          {cart.discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <dt>الخصم</dt>
              <dd className="num">− {formatEGP(cart.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-mute">التوصيل (تقديري)</dt>
            <dd className="num">{cart.shippingEstimate === 0 ? "مجاني" : formatEGP(cart.shippingEstimate)}</dd>
          </div>
          <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-bold">
            <dt>الإجمالي</dt>
            <dd className="num">{formatEGP(cart.total)}</dd>
          </div>
        </dl>

        <Link href="/checkout" className="btn btn-solid mt-5 w-full">
          كمّل الشراء
        </Link>
        <p className="mt-3 text-center text-[11px] leading-relaxed text-mute">
          الدفع في نسخة العرض تجريبي. بياناتك مش بتخرج من السيرفر المحلي.
        </p>
      </aside>
    </div>
  );
}
