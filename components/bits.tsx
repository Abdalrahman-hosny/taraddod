import Link from "next/link";
import type { OrderStatus } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";

export function Stars({ rating, count }: { rating: number; count?: number }) {
  const rounded = Math.round(rating);
  return (
    <span className="inline-flex items-center gap-1" aria-label={`تقييم ${rating} من ٥`}>
      <span aria-hidden="true" className="text-[13px] tracking-[0.12em] text-ink">
        {"★".repeat(rounded)}
        <span className="text-ink/20">{"★".repeat(5 - rounded)}</span>
      </span>
      {count !== undefined && <span className="label">{count} تقييم</span>}
    </span>
  );
}

export function Badge({ children, tone = "lime" }: { children: React.ReactNode; tone?: "lime" | "ink" | "paper" }) {
  const tones = {
    lime: "bg-lime text-ink",
    ink: "bg-ink text-paper",
    paper: "bg-paper text-ink border border-ink",
  };
  return <span className={`label inline-block px-2 py-1 !text-[9px] ${tones[tone]}`}>{children}</span>;
}

const STATUS_TONE: Record<OrderStatus, string> = {
  pending: "bg-lime text-ink",
  confirmed: "bg-ink text-paper",
  shipped: "bg-cobalt text-white",
  delivered: "bg-emerald-700 text-white",
  cancelled: "bg-ink/10 text-ink",
};

export function StatusChip({ status }: { status: OrderStatus }) {
  return (
    <span className={`label inline-block px-2 py-1 !text-[9px] ${STATUS_TONE[status]}`}>{STATUS_LABELS[status]}</span>
  );
}

export function Breadcrumb({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="مسار التنقل" className="label flex flex-wrap items-center gap-2">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="flex items-center gap-2">
          {item.href ? (
            <Link href={item.href} className="hover:text-ink">
              {item.label}
            </Link>
          ) : (
            <span className="text-ink">{item.label}</span>
          )}
          {index < items.length - 1 && <span aria-hidden="true">/</span>}
        </span>
      ))}
    </nav>
  );
}

export function SectionHead({
  index,
  title,
  href,
  linkLabel = "شوف الكل",
  desc,
}: {
  index: string;
  title: string;
  href?: string;
  linkLabel?: string;
  desc?: string;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-ink/15 pb-4">
      <div>
        <div className="label mb-2">{index}</div>
        <h2 className="text-3xl font-bold md:text-4xl">{title}</h2>
        {desc && <p className="mt-2 max-w-xl text-sm text-mute">{desc}</p>}
      </div>
      {href && (
        <Link href={href} className="navlink label !text-ink">
          {linkLabel} ←
        </Link>
      )}
    </div>
  );
}
