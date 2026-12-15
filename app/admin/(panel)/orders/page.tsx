import Link from "next/link";
import { listOrdersForAdmin } from "@/lib/orders";
import { StatusChip } from "@/components/bits";
import { formatEGP } from "@/lib/money";
import { formatDate } from "@/lib/time";
import { ORDER_STATUSES, STATUS_LABELS } from "@/lib/types";

export const dynamic = "force-dynamic";

type Params = { status?: string; q?: string };

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const orders = listOrdersForAdmin({ status: params.status, q: params.q, limit: 100 });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold">الطلبات</h2>
          <p className="label mt-1">{orders.length} طلب معروض</p>
        </div>
        <form action="/admin/orders" className="flex gap-2">
          {params.status && <input type="hidden" name="status" value={params.status} />}
          <input name="q" defaultValue={params.q ?? ""} className="field w-48" placeholder="رقم الطلب أو التليفون" aria-label="بحث في الطلبات" />
          <button type="submit" className="btn">بحث</button>
        </form>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href="/admin/orders" className={`label border px-2 py-1 ${!params.status ? "border-ink bg-ink text-paper" : "border-ink/25 hover:border-ink"}`}>
          الكل
        </Link>
        {ORDER_STATUSES.map((status) => (
          <Link
            key={status}
            href={`/admin/orders?status=${status}`}
            className={`label border px-2 py-1 ${params.status === status ? "border-ink bg-ink text-paper" : "border-ink/25 hover:border-ink"}`}
          >
            {STATUS_LABELS[status]}
          </Link>
        ))}
      </div>

      <div className="overflow-x-auto border border-ink/15 bg-card">
        <table className="w-full text-sm">
          <thead className="bg-ink text-paper">
            <tr>
              <th className="label px-3 py-2 text-start !text-paper/70">الطلب</th>
              <th className="label px-3 py-2 text-start !text-paper/70">العميل</th>
              <th className="label px-3 py-2 text-start !text-paper/70">المدينة</th>
              <th className="label px-3 py-2 text-start !text-paper/70">التاريخ</th>
              <th className="label px-3 py-2 text-start !text-paper/70">الحالة</th>
              <th className="label px-3 py-2 text-start !text-paper/70">الإجمالي</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-ink/5 hover:bg-ink/[0.03]">
                <td className="px-3 py-2 font-mono text-xs font-bold">{order.number}</td>
                <td className="px-3 py-2">
                  {order.name}
                  <span className="label ms-2">{order.phone}</span>
                </td>
                <td className="px-3 py-2 text-xs">{order.city}</td>
                <td className="px-3 py-2 text-xs text-mute">{formatDate(order.created_at)}</td>
                <td className="px-3 py-2"><StatusChip status={order.status} /></td>
                <td className="num px-3 py-2">{formatEGP(order.total)}</td>
                <td className="px-3 py-2 text-end">
                  <Link href={`/admin/orders/${order.id}`} className="label border border-ink/20 px-2 py-1 hover:border-ink hover:text-ink">
                    فتح
                  </Link>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-10 text-center text-sm text-mute">مفيش طلبات بالفلتر ده.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
