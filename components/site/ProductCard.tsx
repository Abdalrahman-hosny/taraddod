"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PhotoBlock } from "@/components/photo";
import { Stars } from "@/components/bits";
import { formatEGP } from "@/lib/money";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const firstAvailable = product.variants.find((variant) => variant.stock > 0);
  const soldOut = !firstAvailable;

  async function quickAdd() {
    if (!firstAvailable) return;
    setState("busy");
    const response = await fetch("/api/cart/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId: firstAvailable.id, qty: 1 }),
    });
    if (response.ok) {
      setState("done");
      router.refresh();
      setTimeout(() => setState("idle"), 1600);
    } else {
      setState("error");
      setTimeout(() => setState("idle"), 2000);
    }
  }

  return (
    <article className="pcard group relative flex flex-col border border-ink/15 bg-card transition-colors duration-300 hover:border-ink">
      <Link href={`/product/${product.slug}`} className="relative block overflow-hidden" aria-label={product.name}>
        <PhotoBlock product={product} />
        <div className="absolute end-2 top-2 z-20 flex flex-col items-end gap-1">
          {product.badge && (
            <span className="label bg-ink px-2 py-1 !text-[9px] text-paper">{product.badge}</span>
          )}
          {soldOut && <span className="label bg-paper px-2 py-1 !text-[9px] text-ink">خلص</span>}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between">
          <span className="label">{product.brand}</span>
          <Stars rating={product.rating || 0} />
        </div>
        <h3 className="text-lg font-bold leading-snug">
          <Link href={`/product/${product.slug}`} className="hover:underline decoration-2 underline-offset-4">
            {product.name}
          </Link>
        </h3>
        <p className="line-clamp-2 text-[13px] text-mute">{product.tagline}</p>

        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <div className="num text-lg font-bold">{formatEGP(product.price)}</div>
            {product.comparePrice && (
              <div className="num text-xs text-mute line-through">{formatEGP(product.comparePrice)}</div>
            )}
          </div>
          <button
            type="button"
            onClick={quickAdd}
            disabled={soldOut || state === "busy"}
            className="pcard-quick border border-ink bg-paper px-3 py-1.5 text-[12px] font-semibold hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:opacity-50"
            aria-label={`أضف ${product.name} للسلة`}
          >
            {soldOut ? "غير متاح" : state === "done" ? "اتضافت ✓" : state === "error" ? "جرّب تاني" : state === "busy" ? "…" : "أضف بسرعة"}
          </button>
        </div>
        <span className="pcard-underline mt-1 block h-px bg-ink" aria-hidden="true" />
      </div>
    </article>
  );
}
