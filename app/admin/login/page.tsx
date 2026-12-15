import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const metadata: Metadata = { title: "دخول الإدارة" };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const user = await getSessionUser();
  if (user?.role === "admin") redirect("/admin");

  return (
    <div className="mx-auto grid max-w-4xl gap-10 px-5 py-16 md:grid-cols-2">
      <div>
        <p className="label">ADMIN</p>
        <h1 className="mt-3 text-3xl font-extrabold">لوحة إدارة تردد</h1>
        <p className="mt-3 text-sm leading-relaxed text-mute">
          لوحة واحدة لإدارة المنتجات والمخزون والطلبات وأكواد الخصم. كل المسارات محمية على السيرفر: أي طلب من غير
          جلسة إدارة بيرجع ٤٠١ أو ٤٠٣ حتى لو دخلت الرابط مباشرة.
        </p>
        <ul className="mt-6 space-y-2 border-t border-ink/15 pt-4 text-sm">
          <li>· إحصائيات المبيعات والمخزون المنخفض</li>
          <li>· تعديل المنتجات والأسعار والمخزون لكل اختيار</li>
          <li>· تغيير حالة الطلب مع إرجاع المخزون عند الإلغاء</li>
          <li>· إنشاء وإيقاف أكواد الخصم</li>
        </ul>
      </div>
      <AdminLoginForm />
    </div>
  );
}
