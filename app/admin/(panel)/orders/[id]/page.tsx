import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getOrderByNumber } from "@/lib/orders";
import { OrderActions } from "@/components/admin/OrderActions";
import { StatusChip } from "@/components/bits";
import { formatEGP } from "@/lib/money";
import { formatDate } from "@/lib/time";
import { STATUS_LABELS, type OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const row = db.prepare("SELECT number FROM orders WHERE id = ?").get(Number(id)) as { number: string } | undefined;
  if (!row) notFound();
  const found = getOrderByNumber(row.number);
  if (!found) notFound();
  const { order, items, events } = found;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/admin/orders" className="label hover:text-ink">← كل الطلبات</Link>
          <h2 className="mt-2 font-mono text-2xl font-extrabold">{order.number}</h2>
          <p className="label mt-1">{formatDate(order.created_at, true)}</p>
        </div>
        <div className="text-end">
          <StatusChip status={order.status} />
          <p className="num mt-2 text-2xl font-extrabold">{formatEGP(order.total)}</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <section className="border border-ink/15 bg-card p-5">
          <h3 className="text-lg font-bold">المنتجات</h3>
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="border-b border-ink/15">
                <th className="label py-2 text-start">المنتج</th>
                <th className="label py-2 text-start">الاختيار</th>
                <th className="label py-2 text-start">الكمية</th>
                <th className="label py-2 text-start">السعر</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-ink/5">
                  <td className="py-2">{item.product_name}</td>
                  <td className="py-2 text-xs">{item.variant_label}</td>
                  <td className="num py-2">{item.qty}</td>
                  <td className="num py-2">{formatEGP(item.line_total)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <dl className="mt-4 space-y-1 border-t border-ink/10 pt-3 text-sm">
            <div className="flex justify-between"><dt className="text-mute">المجموع الفرعي</dt><dd className="num">{formatEGP(order.subtotal)}</dd></div>
            {order.discount > 0 && (
              <div className="flex justify-between"><dt className="text-mute">خصم {order.coupon_code}</dt><dd className="num">− {formatEGP(order.discount)}</dd></div>
            )}
            <div className="flex justify-between"><dt className="text-mute">الشحن ({order.shipping_method === "express" ? "سريع" : "عادي"})</dt><dd className="num">{formatEGP(order.shipping_fee)}</dd></div>
            <div className="flex justify-between font-bold"><dt>الإجمالي</dt><dd className="num">{formatEGP(order.total)}</dd></div>
          </dl>
        </section>

        <div className="space-y-5">
          <section className="border border-ink/15 bg-card p-5">
            <h3 className="text-lg font-bold">العميل</h3>
            <div className="mt-3 space-y-1 text-sm">
              <p className="font-semibold">{order.name}</p>
              <p>{order.phone}</p>
              <p className="text-mute">{order.email}</p>
              <p className="mt-2">{order.address}</p>
              <p>{order.city}، {order.governorate}</p>
              {order.notes && <p className="mt-2 text-xs text-mute">ملاحظات: {order.notes}</p>}
            </div>
            <div className="mt-4 border-t border-ink/10 pt-3 text-xs text-mute">
              <p>الدفع: تجريبي · كارت {order.card_last4 ?? "----"}</p>
              <p className="font-mono">{order.payment_ref}</p>
            </div>
          </section>

          <section className="border border-ink/15 bg-card p-5">
            <h3 className="text-lg font-bold">تغيير الحالة</h3>
            <div className="mt-3">
              <OrderActions orderId={order.id} status={order.status as OrderStatus} />
            </div>
          </section>

          <section className="border border-ink/15 bg-card p-5">
            <h3 className="text-lg font-bold">السجل</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {events.map((event) => (
                <li key={event.id} className="flex justify-between gap-2 border-b border-ink/5 pb-1">
                  <span>{STATUS_LABELS[event.status as OrderStatus] ?? event.status}</span>
                  <span className="label">{formatDate(event.created_at, true)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
