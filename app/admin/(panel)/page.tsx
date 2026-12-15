import Link from "next/link";
import { adminStats, listOrdersForAdmin } from "@/lib/orders";
import { StatusChip } from "@/components/bits";
import { formatEGP } from "@/lib/money";
import { formatDate } from "@/lib/time";
import { STATUS_LABELS, type OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export default function AdminDashboard() {
  const stats = adminStats();
  const recent = listOrdersForAdmin({ limit: 6 });
  const maxDaily = Math.max(1, ...stats.daily.map((day) => day.revenue));
  const statusCount = (status: OrderStatus) => stats.byStatus.find((row) => row.status === status)?.count ?? 0;

  return (
    <div className="space-y-6">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["إجمالي المبيعات", formatEGP(stats.revenue.total), `${stats.revenue.orders} طلب`],
          ["آخر ٣٠ يوم", formatEGP(stats.last30.total), `${stats.last30.orders} طلب`],
          ["متوسط الطلب", formatEGP(stats.revenue.orders ? Math.round(stats.revenue.total / stats.revenue.orders) : 0), "بدون الطلبات الملغية"],
          ["عملاء مسجلين", String(stats.customers), "حسابات عملاء"],
        ].map(([label, value, note]) => (
          <div key={label} className="border border-ink/15 bg-card p-4">
            <p className="label">{label}</p>
            <p className="num mt-2 text-2xl font-extrabold">{value}</p>
            <p className="label mt-1">{note}</p>
          </div>
        ))}
      </section>

      <section className="border border-ink/15 bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">مبيعات آخر ١٤ يوم</h2>
          <p className="label">بالجنيه المصري</p>
        </div>
        <div className="mt-6 flex h-40 items-end gap-1.5" role="img" aria-label="رسم بياني لمبيعات آخر ١٤ يوم">
          {stats.daily.length === 0 && <p className="text-sm text-mute">مفيش بيانات كفاية بعد.</p>}
          {stats.daily.map((day) => (
            <div key={day.day} className="group relative flex-1">
              <div
                className="w-full bg-ink transition-colors group-hover:bg-cobalt"
                style={{ height: `${Math.max(6, (day.revenue / maxDaily) * 150)}px` }}
                title={`${day.day}: ${formatEGP(day.revenue)}`}
              />
              <span className="label mt-1 block text-center !text-[8px]">{day.day.slice(8)}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="border border-ink/15 bg-card p-5">
          <h2 className="text-lg font-bold">الطلبات حسب الحالة</h2>
          <ul className="mt-4 space-y-2">
            {(Object.keys(STATUS_LABELS) as OrderStatus[]).map((status) => (
              <li key={status} className="flex items-center justify-between border-b border-ink/10 pb-2">
                <StatusChip status={status} />
                <span className="num text-sm font-bold">{statusCount(status)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="border border-ink/15 bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">مخزون منخفض</h2>
            <Link href="/admin/products" className="label hover:text-ink">كل المنتجات ←</Link>
          </div>
          <ul className="mt-4 space-y-2">
            {stats.lowStock.length === 0 && <li className="text-sm text-mute">كل المقاسات فوق الحد الأدنى.</li>}
            {stats.lowStock.map((row) => (
              <li key={row.id} className="flex items-center justify-between gap-2 border-b border-ink/10 pb-2 text-sm">
                <span>
                  {row.name} <span className="label">{row.label}</span>
                </span>
                <span className={`num font-bold ${row.stock === 0 ? "text-red-700" : "text-amber-700"}`}>{row.stock}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="border border-ink/15 bg-card p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">آخر الطلبات</h2>
          <Link href="/admin/orders" className="label hover:text-ink">كل الطلبات ←</Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink/15 text-start">
                <th className="label py-2 text-start">الطلب</th>
                <th className="label py-2 text-start">العميل</th>
                <th className="label py-2 text-start">التاريخ</th>
                <th className="label py-2 text-start">الحالة</th>
                <th className="label py-2 text-start">الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((order) => (
                <tr key={order.id} className="border-b border-ink/5">
                  <td className="py-2">
                    <Link href={`/admin/orders/${order.id}`} className="font-mono text-xs font-bold hover:underline">
                      {order.number}
                    </Link>
                  </td>
                  <td className="py-2">{order.name}</td>
                  <td className="py-2 text-xs text-mute">{formatDate(order.created_at)}</td>
                  <td className="py-2"><StatusChip status={order.status} /></td>
                  <td className="num py-2">{formatEGP(order.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
