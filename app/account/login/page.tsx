import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AuthClient } from "@/components/auth/AuthClient";
import { Breadcrumb } from "@/components/bits";

export const metadata: Metadata = { title: "تسجيل الدخول" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect("/account");

  return (
    <div className="mx-auto max-w-md px-5 py-14">
      <Breadcrumb items={[{ href: "/", label: "الرئيسية" }, { label: "تسجيل الدخول" }]} />
      <h1 className="mt-6 text-3xl font-extrabold">أهلًا بيك تاني</h1>
      <p className="mt-2 text-sm text-mute">سجّل دخولك عشان تلاقي طلباتك ومفضلتك في مكان واحد.</p>
      <div className="mt-6">
        <Suspense fallback={<div className="h-80 border border-ink/20" />}>
          <AuthClient mode="login" />
        </Suspense>
      </div>
      <div className="mt-6 border border-ink/15 bg-card p-4">
        <p className="label">حساب تجريبي جاهز</p>
        <p className="mt-2 font-mono text-xs">sara@example.com · Demo#1234</p>
      </div>
    </div>
  );
}
