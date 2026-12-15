import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getCartView } from "@/lib/cart";
import { NavMobile } from "./NavMobile";

const NAV = [
  { href: "/shop", label: "المتجر" },
  { href: "/shop?category=audio", label: "سماعات" },
  { href: "/shop?category=desk", label: "عتاد المكتب" },
  { href: "/track", label: "تتبع طلب" },
  { href: "/faq", label: "أسئلة" },
];

export async function Header() {
  const [cart, user] = await Promise.all([getCartView(), getSessionUser()]);
  return (
    <header className="sticky top-0 z-50 border-b border-ink bg-paper/95 backdrop-blur">
      <div className="hidden items-center justify-between border-b border-ink/15 px-5 py-1.5 md:flex">
        <p className="label">توصيل لكل محافظات مصر · ضمان محلي على كل الأجهزة</p>
        <p className="label flex items-center gap-2">
          <span className="blink inline-block h-1.5 w-1.5 bg-cobalt" aria-hidden="true" />
          نسخة عرض: الدفع تجريبي ومفيش فلوس بتتحول
        </p>
      </div>
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 py-3">
        <Link href="/" className="group flex items-center gap-3" aria-label="تردد — الصفحة الرئيسية">
          <span className="grid h-9 w-9 place-items-center border border-ink bg-ink text-lime transition-transform duration-300 group-hover:rotate-6">
            <span className="text-lg font-bold leading-none">ت</span>
          </span>
          <span className="leading-none">
            <span className="block text-xl font-extrabold tracking-tight">تَرَدُّد</span>
            <span className="label mt-1 block !text-[8px]">TARADDOD STORE</span>
          </span>
        </Link>
        <nav className="hidden flex-1 items-center justify-center gap-6 md:flex" aria-label="التنقل الرئيسي">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="navlink text-[13px] font-medium">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-2 md:ms-0">
          <form action="/shop" className="hidden items-center border border-ink/20 focus-within:border-ink md:flex">
            <input name="q" placeholder="ابحث…" aria-label="ابحث في المتجر" className="w-32 bg-transparent px-3 py-1.5 text-sm outline-none" />
            <button type="submit" className="border-s border-ink/20 px-2 py-1.5 text-xs" aria-label="ابحث">
              ⌕
            </button>
          </form>
          <Link href={user ? "/account" : "/account/login"} className="hidden border border-ink/20 px-3 py-1.5 text-xs md:block">
            {user ? user.name.split(" ")[0] : "حسابي"}
          </Link>
          <Link href="/cart" className="relative flex items-center gap-2 border border-ink bg-ink px-3 py-1.5 text-xs text-paper">
            السلة
            <span className="num inline-grid h-5 min-w-5 place-items-center bg-lime px-1 text-[11px] font-bold text-ink" aria-live="polite">
              {cart.count}
            </span>
          </Link>
          <NavMobile items={NAV} />
        </div>
      </div>
    </header>
  );
}
