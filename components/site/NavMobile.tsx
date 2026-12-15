"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Item = { href: string; label: string };

export function NavMobile({ items }: { items: Item[] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        className="border border-ink px-3 py-2 text-sm md:hidden"
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "إغلاق" : "القائمة"}
      </button>

      {open && (
        <div id="mobile-nav" className="fixed inset-0 top-[104px] z-40 overflow-y-auto bg-paper md:hidden">
          <nav className="flex flex-col divide-y divide-ink/10 border-y border-ink/15">
            {items.map((item, index) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between px-5 py-4 text-lg font-semibold"
              >
                <span>{item.label}</span>
                <span className="label">{String(index + 1).padStart(2, "0")}</span>
              </Link>
            ))}
            <Link href="/cart" onClick={() => setOpen(false)} className="flex items-center justify-between px-5 py-4 text-lg font-semibold">
              <span>السلة</span>
              <span className="label">CART</span>
            </Link>
          </nav>
          <form action="/shop" className="p-5">
            <label className="field-label" htmlFor="mobile-search">
              دوّر على منتج
            </label>
            <input id="mobile-search" name="q" className="field" placeholder="سماعة، كيبورد، شاحن…" />
          </form>
        </div>
      )}
    </>
  );
}
