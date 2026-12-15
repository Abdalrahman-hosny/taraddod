import { db } from "@/lib/db";
import { CouponForm, CouponToggle } from "@/components/admin/CouponForm";
import { formatEGP } from "@/lib/money";

export const dynamic = "force-dynamic";

type CouponRow = {
  code: string;
  kind: "percent" | "fixed";
  value: number;
  min_subtotal: number;
  max_uses: number | null;
  used_count: number;
  expires_at: string | null;
  active: number;
};

export default function AdminCouponsPage() {
  const coupons = db.prepare("SELECT * FROM coupons ORDER BY active DESC, code").all() as CouponRow[];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-extrabold">أكواد الخصم</h2>
        <p className="label mt-1">{coupons.filter((coupon) => coupon.active).length} كود مفعّل من {coupons.length}</p>
      </div>

      <CouponForm />

      <div className="overflow-x-auto border border-ink/15 bg-card">
        <table className="w-full text-sm">
          <thead className="bg-ink text-paper">
            <tr>
              <th className="label px-3 py-2 text-start !text-paper/70">الكود</th>
              <th className="label px-3 py-2 text-start !text-paper/70">القيمة</th>
              <th className="label px-3 py-2 text-start !text-paper/70">أقل طلب</th>
              <th className="label px-3 py-2 text-start !text-paper/70">الاستخدام</th>
              <th className="label px-3 py-2 text-start !text-paper/70">ينتهي</th>
              <th className="label px-3 py-2 text-start !text-paper/70">الحالة</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {coupons.map((coupon) => {
              const exhausted = coupon.max_uses !== null && coupon.used_count >= coupon.max_uses;
              const expired = Boolean(coupon.expires_at && coupon.expires_at < new Date().toISOString().slice(0, 10));
              return (
                <tr key={coupon.code} className="border-b border-ink/5">
                  <td className="px-3 py-2 font-mono text-xs font-bold">{coupon.code}</td>
                  <td className="px-3 py-2">
                    {coupon.kind === "percent" ? `${coupon.value}%` : formatEGP(coupon.value)}
                  </td>
                  <td className="num px-3 py-2">{coupon.min_subtotal ? formatEGP(coupon.min_subtotal) : "—"}</td>
                  <td className="num px-3 py-2">{coupon.used_count}{coupon.max_uses !== null ? ` / ${coupon.max_uses}` : ""}</td>
                  <td className="px-3 py-2 text-xs">{coupon.expires_at ?? "—"}</td>
                  <td className="px-3 py-2">
                    <span className={`label border px-2 py-1 ${coupon.active && !exhausted && !expired ? "border-ink bg-lime !text-ink" : "border-ink/25"}`}>
                      {!coupon.active ? "موقوف" : exhausted ? "مستنفد" : expired ? "منتهي" : "شغال"}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-end">
                    <CouponToggle code={coupon.code} active={coupon.active} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
