import type { Metadata } from "next";
import Link from "next/link";
import { getCartView } from "@/lib/cart";
import { CartClient } from "@/components/cart/CartClient";
import { Breadcrumb } from "@/components/bits";

export const metadata: Metadata = { title: "السلة" };
export const dynamic = "force-dynamic";

export default async function CartPage() {
  const cart = await getCartView();

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <Breadcrumb items={[{ href: "/", label: "الرئيسية" }, { label: "السلة" }]} />
      <div className="mt-6 flex items-end justify-between border-b border-ink pb-6">
        <h1 className="text-4xl font-extrabold">السلة</h1>
        <p className="label">خطوة ١ من ٣</p>
      </div>
      <div className="mt-8">
        <CartClient initialCart={cart} />
      </div>
      <p className="mt-10 text-center text-sm text-mute">
        عندك كود من برّه؟{" "}
        <Link href="/faq" className="underline">
          شوف شروط الأكواد
        </Link>
      </p>
    </div>
  );
}
