import type { Product } from "@/lib/types";

/** Photo tile used on cards, cart lines and the gallery. */
export function PhotoBlock({
  product,
  ratio = "aspect-square",
  className = "",
  sizes,
  eager = false,
}: {
  product: Pick<Product, "slug" | "name" | "photo" | "accent">;
  ratio?: string;
  className?: string;
  sizes?: string;
  eager?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden bg-white ${ratio} ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={product.photo}
        alt={product.name}
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        className="pcard-art h-full w-full object-cover transition-transform duration-500"
      />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1.5" style={{ background: product.accent }} aria-hidden="true" />
    </div>
  );
}

/** Small square thumb for cart / checkout / admin rows. */
export function PhotoThumb({
  product,
  className = "h-12 w-12",
}: {
  product: Pick<Product, "name" | "photo" | "accent">;
  className?: string;
}) {
  return (
    <span className={`relative inline-block shrink-0 overflow-hidden border border-ink/10 bg-white ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={product.photo} alt={product.name} loading="lazy" className="h-full w-full object-cover" />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1" style={{ background: product.accent }} aria-hidden="true" />
    </span>
  );
}
