import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AuthClient } from "@/components/auth/AuthClient";
import { Breadcrumb } from "@/components/bits";

export const metadata: Metadata = { title: "حساب جديد" };
export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const user = await getSessionUser();
  if (user) redirect("/account");

  return (
    <div className="mx-auto max-w-md px-5 py-14">
      <Breadcrumb items={[{ href: "/", label: "الرئيسية" }, { label: "حساب جديد" }]} />
      <h1 className="mt-6 text-3xl font-extrabold">اعمل حساب في نص دقيقة</h1>
      <p className="mt-2 text-sm text-mute">
        الحساب بيحفظ طلباتك ومفضلتك. الدفع في النسخة دي تجريبي، فمش محتاج بيانات حقيقية.
      </p>
      <div className="mt-6">
        <Suspense fallback={<div className="h-96 border border-ink/20" />}>
          <AuthClient mode="register" />
        </Suspense>
      </div>
    </div>
  );
}
