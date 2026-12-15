import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";
import { LogoutButton } from "@/components/auth/LogoutButton";

export const metadata: Metadata = { title: "لوحة الإدارة" };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/admin/login");

  if (user.role !== "admin") {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <p className="label">403</p>
        <h1 className="mt-3 text-3xl font-extrabold">الصفحة دي للإدارة فقط</h1>
        <p className="mt-3 text-sm text-mute">
          حسابك ({user.email}) مسجّل كعميل عادي. لو محتاج صلاحية إدارة، سجّل بحساب الأدمن التجريبي.
        </p>
        <Link href="/admin/login" className="btn btn-solid mt-6">تسجيل بحساب إدارة</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink pb-4">
        <div>
          <p className="label">ADMIN CONSOLE</p>
          <h1 className="text-2xl font-extrabold">لوحة إدارة تردد</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="label">{user.email}</span>
          <Link href="/" className="btn btn-ghost">الموقع</Link>
          <LogoutButton />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[200px_1fr]">
        <AdminNav />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
