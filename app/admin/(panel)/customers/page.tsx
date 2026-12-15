import { db } from "@/lib/db";
import { formatEGP } from "@/lib/money";
import { formatDate } from "@/lib/time";

export const dynamic = "force-dynamic";

type CustomerRow = {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  created_at: string;
  order_count: number;
  spent: number;
};

export default function AdminCustomersPage() {
  const customers = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at,
              (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS order_count,
              (SELECT COALESCE(SUM(o.total), 0) FROM orders o WHERE o.user_id = u.id AND o.status != 'cancelled') AS spent
         FROM users u ORDER BY spent DESC, u.id`
    )
    .all() as CustomerRow[];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold">العملاء</h2>
        <p className="label mt-1">{customers.length} حساب مسجل</p>
      </div>

      <div className="overflow-x-auto border border-ink/15 bg-card">
        <table className="w-full text-sm">
          <thead className="bg-ink text-paper">
            <tr>
              <th className="label px-3 py-2 text-start !text-paper/70">الاسم</th>
              <th className="label px-3 py-2 text-start !text-paper/70">البريد</th>
              <th className="label px-3 py-2 text-start !text-paper/70">التليفون</th>
              <th className="label px-3 py-2 text-start !text-paper/70">الطلبات</th>
              <th className="label px-3 py-2 text-start !text-paper/70">إجمالي الشراء</th>
              <th className="label px-3 py-2 text-start !text-paper/70">مسجل من</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr key={customer.id} className="border-b border-ink/5">
                <td className="px-3 py-2 font-semibold">
                  {customer.name}
                  {customer.role === "admin" && <span className="label ms-2 border border-ink bg-lime px-1 !text-ink">إدارة</span>}
                </td>
                <td className="px-3 py-2 text-xs">{customer.email}</td>
                <td className="px-3 py-2 font-mono text-xs">{customer.phone}</td>
                <td className="num px-3 py-2">{customer.order_count}</td>
                <td className="num px-3 py-2">{formatEGP(customer.spent)}</td>
                <td className="px-3 py-2 text-xs text-mute">{formatDate(customer.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs leading-relaxed text-mute">
        ملاحظة: بيانات العملاء دي تجريبية بالكامل وموجودة في قاعدة البيانات المحلية. كلمات المرور محفوظة كـ scrypt hash،
        ومفيش أي بيانات دفع حساسة متخزنة.
      </p>
    </div>
  );
}
