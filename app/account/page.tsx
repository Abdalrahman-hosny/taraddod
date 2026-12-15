import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { listOrdersForUser } from "@/lib/orders";
import { StatusChip, Breadcrumb } from "@/components/bits";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { formatEGP } from "@/lib/money";
import { formatDate } from "@/lib/time";

export const metadata: Metadata = { title: "حسابي" };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) redirect("/account/login?next=/account");

  const orders = listOrdersForUser(user.id);
  const wishlistCount = (
    db.prepare("SELECT COUNT(*) AS c FROM wishlist WHERE user_id = ?").get(user.id) as { c: number }
  ).c;
  const spent = orders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + order.total, 0);

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <Breadcrumb items={[{ href: "/", label: "الرئيسية" }, { label: "حسابي" }]} />

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-6">
        <div>
          <p className="label">حساب</p>
          <h1 className="mt-2 text-4xl font-extrabold">أهلًا، {user.name.split(" ")[0]}</h1>
          <p className="mt-2 text-sm text-mute">{user.email} · {user.phone}</p>
        </div>
        <div className="flex gap-2">
          {user.role === "admin" && (
            <Link href="/admin" className="btn btn-lime">لوحة الإدارة</Link>
          )}
          <LogoutButton />
        </div>
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          ["طلبات", String(orders.length), "/account/orders"],
          ["إجمالي المشتريات", formatEGP(spent), "/account/orders"],
          ["في المفضلة", String(wishlistCount), "/account/wishlist"],
        ].map(([label, value, href]) => (
          <Link key={label} href={href} className="border border-ink/15 bg-card p-5 transition-colors hover:border-ink">
            <dt className="label">{label}</dt>
            <dd className="num mt-2 text-2xl font-extrabold">{value}</dd>
          </Link>
        ))}
      </dl>

      <section className="mt-10">
        <div className="flex items-center justify-between border-b border-ink/15 pb-3">
          <h2 className="text-xl font-bold">آخر الطلبات</h2>
          <Link href="/account/orders" className="label hover:text-ink">كل الطلبات ←</Link>
        </div>

        {orders.length === 0 ? (
          <div className="mt-4 border border-dashed border-ink/30 p-10 text-center">
            <p className="text-sm text-mute">لسه مفيش طلبات. أول طلب بياخد دقيقتين.</p>
            <Link href="/shop" className="btn btn-solid mt-4">ابدأ من المتجر</Link>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-ink/10 border border-ink/15 bg-card">
            {orders.slice(0, 5).map((order) => (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div>
                  <Link href={`/orders/${order.number}`} className="font-mono text-sm font-bold hover:underline">
                    {order.number}
                  </Link>
                  <p className="label mt-1">{formatDate(order.created_at)} · {order.item_count} منتج</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusChip status={order.status} />
                  <span className="num text-sm font-bold">{formatEGP(order.total)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
