"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { QtyStepper } from "@/components/ui";
import { formatEGP } from "@/lib/money";
import type { Product } from "@/lib/types";

export function BuyBox({
  product,
  signedIn,
  saved,
}: {
  product: Product;
  signedIn: boolean;
  saved: boolean;
}) {
  const router = useRouter();
  const firstAvailable = product.variants.find((variant) => variant.stock > 0) ?? product.variants[0];
  const [variantId, setVariantId] = useState<number>(firstAvailable?.id ?? 0);
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState<"idle" | "busy" | "added" | "error">("idle");
  const [message, setMessage] = useState("");
  const [isSaved, setIsSaved] = useState(saved);

  const variant = useMemo(
    () => product.variants.find((item) => item.id === variantId) ?? firstAvailable,
    [product.variants, variantId, firstAvailable]
  );

  const price = product.price + (variant?.priceDelta ?? 0);
  const maxQty = Math.min(variant?.stock ?? 0, 10);

  async function addToCart(goToCart = false) {
    if (!variant || variant.stock <= 0) return;
    setStatus("busy");
    setMessage("");
    const response = await fetch("/api/cart/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId: variant.id, qty }),
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setStatus("error");
      setMessage(data.error ?? "حصلت مشكلة، جرّب تاني");
      return;
    }
    setStatus("added");
    router.refresh();
    if (goToCart) router.push("/cart");
    else setTimeout(() => setStatus("idle"), 2200);
  }

  async function toggleWishlist() {
    if (!signedIn) {
      router.push("/account/login?next=" + encodeURIComponent(`/product/${product.slug}`));
      return;
    }
    const response = await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id }),
    });
    if (response.ok) {
      const data = (await response.json()) as { saved: boolean };
      setIsSaved(data.saved);
      router.refresh();
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-end gap-3">
        <p className="num text-3xl font-extrabold">{formatEGP(price)}</p>
        {product.comparePrice && (
          <p className="num pb-1 text-sm text-mute line-through">{formatEGP(product.comparePrice)}</p>
        )}
        <span className="label mb-1">شامل الضريبة</span>
      </div>

      <div>
        <p className="field-label">الاختيار ({product.variants.length})</p>
        <div className="flex flex-wrap gap-2">
          {product.variants.map((item) => {
            const out = item.stock <= 0;
            const selected = item.id === variant?.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setVariantId(item.id);
                  setQty(1);
                  setStatus("idle");
                }}
                aria-pressed={selected}
                className={`flex items-center gap-2 border px-3 py-2 text-sm transition-colors ${
                  selected ? "border-ink bg-ink text-paper" : "border-ink/25 hover:border-ink"
                } ${out ? "opacity-40" : ""}`}
              >
                {item.swatch && (
                  <span className="inline-block h-3 w-3 border border-ink/40" style={{ background: item.swatch }} aria-hidden="true" />
                )}
                <span>{item.label}</span>
                {out && <span className="label !text-[9px]">خلص</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div>
          <p className="field-label">الكمية</p>
          <QtyStepper value={qty} max={Math.max(1, maxQty)} onChange={setQty} />
        </div>
        <div>
          <p className="field-label">المتاح</p>
          <p className={`text-sm font-semibold ${maxQty === 0 ? "text-red-700" : maxQty <= 5 ? "text-amber-700" : ""}`}>
            {maxQty === 0 ? "غير متاح حاليًا" : maxQty <= 5 ? `آخر ${variant?.stock} قطع` : `${variant?.stock} متاح`}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => addToCart(false)}
          disabled={maxQty === 0 || status === "busy"}
          className="btn btn-solid flex-1"
        >
          {status === "busy" ? "بيضيف…" : status === "added" ? "اتضافت للسلة ✓" : "أضف للسلة"}
        </button>
        <button
          type="button"
          onClick={() => addToCart(true)}
          disabled={maxQty === 0 || status === "busy"}
          className="btn btn-lime flex-1"
        >
          اشتري دلوقتي
        </button>
        <button
          type="button"
          onClick={toggleWishlist}
          aria-pressed={isSaved}
          className={`btn ${isSaved ? "bg-lime" : "btn-ghost"}`}
          aria-label={isSaved ? "شيل من المفضلة" : "ضيف للمفضلة"}
        >
          {isSaved ? "★ في المفضلة" : "☆ المفضلة"}
        </button>
      </div>

      {message && <p className="text-sm text-red-700">{message}</p>}

      <ul className="space-y-1 border-t border-ink/10 pt-4 text-[13px] text-mute">
        <li>· توصيل ٤٨ ساعة لكل المحافظات، ومجاني فوق ٤٠٠٠ ج.م.</li>
        <li>· الدفع في نسخة العرض تجريبي بالكامل، ومفيش أي مبلغ بيتحول.</li>
        <li>· إرجاع خلال ١٤ يوم لو المنتج زي ما وصل.</li>
      </ul>

      <p className="label">
        محتاج مساعدة؟{" "}
        <Link href="/faq" className="!text-ink underline">
          الأسئلة الشائعة
        </Link>
      </p>
    </div>
  );
}
