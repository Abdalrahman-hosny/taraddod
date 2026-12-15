import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackForm } from "@/components/site/TrackForm";
import { Breadcrumb } from "@/components/bits";

export const metadata: Metadata = { title: "تتبع طلب" };

export default function TrackPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <Breadcrumb items={[{ href: "/", label: "الرئيسية" }, { label: "تتبع طلب" }]} />
      <h1 className="mt-6 text-4xl font-extrabold">فين طلبي؟</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-mute">
        اكتب رقم الطلب ورقم التليفون اللي استخدمته وقت الشراء. لو عامل حساب، هتلاقي كل طلباتك في صفحة «طلباتي» من غير
        ما تدخل أي بيانات.
      </p>
      <div className="mt-8">
        <Suspense fallback={<div className="h-64 border border-ink/20" />}>
          <TrackForm />
        </Suspense>
      </div>
      <div className="mt-6 border border-ink/15 bg-card p-4 text-xs leading-relaxed text-mute">
        <p className="label mb-2">ملاحظة أمنية</p>
        تفاصيل الطلب مش بتتعرض غير لو رقم التليفون مطابق، عشان محدش يشوف طلبات غيره بمجرد ما يخمّن رقم الطلب.
      </div>
    </div>
  );
}
