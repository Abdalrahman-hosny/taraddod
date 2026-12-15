"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "نظرة عامة", code: "01" },
  { href: "/admin/orders", label: "الطلبات", code: "02" },
  { href: "/admin/products", label: "المنتجات", code: "03" },
  { href: "/admin/coupons", label: "أكواد الخصم", code: "04" },
  { href: "/admin/customers", label: "العملاء", code: "05" },
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="h-fit border border-ink/15 bg-card" aria-label="تنقل الإدارة">
      <ul className="divide-y divide-ink/10">
        {LINKS.map((link) => {
          const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center justify-between px-4 py-3 text-sm transition-colors ${
                  active ? "bg-ink text-paper" : "hover:bg-ink/5"
                }`}
              >
                <span>{link.label}</span>
                <span className={`label ${active ? "!text-paper/60" : ""}`}>{link.code}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
