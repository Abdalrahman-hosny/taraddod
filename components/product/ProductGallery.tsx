"use client";

import { useState } from "react";
import type { Product } from "@/lib/types";

const VIEWS = [
  { label: "كامل", scale: 1, origin: "50% 50%" },
  { label: "قريب", scale: 1.6, origin: "50% 45%" },
  { label: "تفاصيل", scale: 2.4, origin: "40% 35%" },
];

export function ProductGallery({ product }: { product: Product }) {
  const [active, setActive] = useState(0);
  const view = VIEWS[active];

  return (
    <div>
      <div className="relative aspect-square overflow-hidden border border-ink bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.photo}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500"
          style={{ transform: `scale(${view.scale})`, transformOrigin: view.origin }}
        />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-2" style={{ background: product.accent }} aria-hidden="true" />
        <span className="label absolute bottom-4 start-3 border border-ink bg-paper px-2 py-1">{view.label}</span>
      </div>

      <div className="mt-3 flex gap-2" role="tablist" aria-label="صور المنتج">
        {VIEWS.map((item, index) => (
          <button
            key={item.label}
            type="button"
            role="tab"
            aria-selected={index === active}
            aria-label={item.label}
            onClick={() => setActive(index)}
            className={`relative h-20 w-20 overflow-hidden border bg-white transition-colors ${index === active ? "border-ink" : "border-ink/20 hover:border-ink/60"}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.photo}
              alt=""
              className="h-full w-full object-cover"
              style={{ transform: `scale(${item.scale})`, transformOrigin: item.origin }}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
