import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCartView } from "@/lib/cart";
import { getSessionUser } from "@/lib/auth";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { Breadcrumb } from "@/components/bits";

export const metadata: Metadata = { title: "إتمام الشراء" };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const [cart, user] = await Promise.all([getCartView(), getSessionUser()]);
  if (!cart.lines.length) redirect("/cart");

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <Breadcrumb items={[{ href: "/", label: "الرئيسية" }, { href: "/cart", label: "السلة" }, { label: "الدفع" }]} />
      <div className="mt-6 flex items-end justify-between border-b border-ink pb-6">
        <h1 className="text-4xl font-extrabold">إتمام الشراء</h1>
        <p className="label">خطوة ٢ من ٣</p>
      </div>
      <div className="mt-8">
        <CheckoutClient
          cart={cart}
          defaults={{ name: user?.name ?? "", email: user?.email ?? "", phone: user?.phone ?? "" }}
        />
      </div>
    </div>
  );
}
