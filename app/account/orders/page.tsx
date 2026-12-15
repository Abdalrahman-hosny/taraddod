import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { listOrdersForUser } from "@/lib/orders";
import { StatusChip, Breadcrumb } from "@/components/bits";
import { formatEGP } from "@/lib/money";
import { formatDate } from "@/lib/time";

export const metadata: Metadata = { title: "طلباتي" };
export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const user = await getSessionUser();
  if (!user) redirect("/account/login?next=/account/orders");
  const orders = listOrdersForUser(user.id);

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <Breadcrumb items={[{ href: "/", label: "الرئيسية" }, { href: "/account", label: "حسابي" }, { label: "طلباتي" }]} />
      <h1 className="mt-6 text-4xl font-extrabold">طلباتي</h1>
      <p className="mt-2 text-sm text-mute">{orders.length} طلب على الحساب.</p>

      {orders.length === 0 ? (
        <div className="mt-8 border border-dashed border-ink/30 p-12 text-center">
          <p className="text-sm text-mute">لسه مفيش طلبات على الحساب ده.</p>
          <Link href="/shop" className="btn btn-solid mt-4">روح للمتجر</Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {orders.map((order) => (
            <li key={order.id} className="border border-ink/15 bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Link href={`/orders/${order.number}`} className="font-mono text-sm font-bold hover:underline">
                    {order.number}
                  </Link>
                  <p className="label mt-1">
                    {formatDate(order.created_at, true)} · {order.item_count} منتج · {order.city}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusChip status={order.status} />
                  <span className="num text-sm font-bold">{formatEGP(order.total)}</span>
                  <Link href={`/orders/${order.number}`} className="label border border-ink/20 px-2 py-1 hover:border-ink hover:text-ink">
                    التفاصيل
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
