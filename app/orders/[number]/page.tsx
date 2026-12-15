import Link from "next/link";
import type { Metadata } from "next";
import { getOrderByNumber } from "@/lib/orders";
import { getSessionUser } from "@/lib/auth";
import { StatusChip, Breadcrumb } from "@/components/bits";
import { formatEGP } from "@/lib/money";
import { formatDate } from "@/lib/time";
import { STATUS_LABELS, type OrderStatus } from "@/lib/types";

export const metadata: Metadata = { title: "تفاصيل الطلب" };
export const dynamic = "force-dynamic";

const FLOW: OrderStatus[] = ["pending", "confirmed", "shipped", "delivered"];

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ phone?: string }>;
}) {
  const { number } = await params;
  const { phone } = await searchParams;
  const found = getOrderByNumber(number);
  const user = await getSessionUser();

  if (!found) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20 text-center">
        <h1 className="text-3xl font-extrabold">الطلب مش موجود</h1>
        <p className="mt-3 text-sm text-mute">راجع رقم الطلب، أو ابحث برقم التليفون من صفحة التتبع.</p>
        <Link href="/track" className="btn btn-solid mt-6">
          تتبع طلب
        </Link>
      </div>
    );
  }

  const { order, items, events } = found;
  const ownsOrder = Boolean(user && (order.user_id === user.id || user.role === "admin"));
  const phoneMatches = Boolean(phone && order.phone.replace(/\D/g, "").endsWith(phone.replace(/\D/g, "").slice(-9)));

  if (!ownsOrder && !phoneMatches) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20 text-center">
        <h1 className="text-3xl font-extrabold">محتاج رقم التليفون</h1>
        <p className="mt-3 text-sm text-mute">
          الطلب {order.number} موجود، بس عشان نعرض تفاصيله لازم تدخل رقم التليفون اللي اتعمل بيه الطلب، أو تسجّل الدخول
          بنفس الحساب.
        </p>
        <Link href={`/track?number=${order.number}`} className="btn btn-solid mt-6">
          اكتب رقم التليفون
        </Link>
      </div>
    );
  }

  const currentIndex = FLOW.indexOf(order.status);
  const cancelled = order.status === "cancelled";

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <Breadcrumb items={[{ href: "/", label: "الرئيسية" }, { href: "/account/orders", label: "طلباتي" }, { label: order.number }]} />

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-6">
        <div>
          <p className="label">خطوة ٣ من ٣ · تم إنشاء الطلب</p>
          <h1 className="mt-2 text-4xl font-extrabold">شكرًا، {order.name.split(" ")[0]}!</h1>
          <p className="mt-2 text-sm text-mute">
            رقم الطلب <span className="font-mono font-bold text-ink">{order.number}</span> · {formatDate(order.created_at, true)}
          </p>
        </div>
        <div className="text-end">
          <StatusChip status={order.status} />
          <p className="num mt-2 text-2xl font-extrabold">{formatEGP(order.total)}</p>
        </div>
      </div>

      <section className="mt-8 border border-ink/15 bg-card p-5">
        <h2 className="text-lg font-bold">حالة الطلب</h2>
        {cancelled ? (
          <p className="mt-3 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            الطلب ده اتلغى. لو محتاج مساعدة كلّمنا على البريد.
          </p>
        ) : (
          <ol className="mt-4 grid gap-3 sm:grid-cols-4">
            {FLOW.map((step, index) => {
              const done = index <= currentIndex;
              return (
                <li key={step} className={`border p-3 ${done ? "border-ink bg-lime/30" : "border-ink/15"}`}>
                  <p className="label">{String(index + 1).padStart(2, "0")}</p>
                  <p className={`mt-1 text-sm font-semibold ${done ? "" : "text-mute"}`}>{STATUS_LABELS[step]}</p>
                  {done && <p className="mt-1 text-[11px] text-mute">تم</p>}
                </li>
              );
            })}
          </ol>
        )}

        <ul className="mt-5 space-y-2 border-t border-ink/10 pt-4">
          {events.map((event) => (
            <li key={event.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>
                <span className="font-semibold">{STATUS_LABELS[event.status as OrderStatus] ?? event.status}</span>
                <span className="text-mute"> — {event.note}</span>
              </span>
              <span className="label">{formatDate(event.created_at, true)}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="border border-ink/15 bg-card p-5">
          <h2 className="text-lg font-bold">المنتجات</h2>
          <ul className="mt-4 divide-y divide-ink/10">
            {items.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-semibold">{item.product_name}</p>
                  <p className="label">{item.variant_label} · {item.sku} · ×{item.qty}</p>
                </div>
                <p className="num text-sm">{formatEGP(item.line_total)}</p>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-ink/10 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-mute">المجموع الفرعي</dt><dd className="num">{formatEGP(order.subtotal)}</dd></div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700"><dt>خصم {order.coupon_code}</dt><dd className="num">− {formatEGP(order.discount)}</dd></div>
            )}
            <div className="flex justify-between"><dt className="text-mute">التوصيل</dt><dd className="num">{order.shipping_fee === 0 ? "مجاني" : formatEGP(order.shipping_fee)}</dd></div>
            <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-bold"><dt>الإجمالي</dt><dd className="num">{formatEGP(order.total)}</dd></div>
          </dl>
        </section>

        <section className="border border-ink/15 bg-card p-5">
          <h2 className="text-lg font-bold">التوصيل</h2>
          <div className="mt-3 space-y-1 text-sm">
            <p className="font-semibold">{order.name}</p>
            <p>{order.phone}</p>
            <p className="text-mute">{order.email}</p>
            <p className="mt-2 leading-relaxed">
              {order.address}
              <br />
              {order.city}، {order.governorate}
            </p>
            {order.notes && <p className="mt-2 text-xs text-mute">ملاحظات: {order.notes}</p>}
          </div>

          <div className="mt-5 border-t border-ink/10 pt-4 text-sm">
            <p className="label">الدفع</p>
            <p className="mt-1">تجريبي · كارت ينتهي بـ {order.card_last4 ?? "----"}</p>
            <p className="font-mono text-xs text-mute">{order.payment_ref}</p>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/shop" className="btn btn-ghost flex-1">كمّل تسوق</Link>
            {!user && <Link href="/account/register" className="btn btn-solid flex-1">اعمل حساب</Link>}
          </div>
        </section>
      </div>
    </div>
  );
}
