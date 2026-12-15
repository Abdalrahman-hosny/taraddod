import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb } from "@/components/bits";

export const metadata: Metadata = { title: "الأسئلة الشائعة" };

const FAQ = [
  {
    q: "الدفع هنا حقيقي؟",
    a: "لأ. المتجر ده نسخة عرض (portfolio demo). صفحة الدفع بتتحقق من شكل بيانات الكارت على السيرفر وبتنشئ طلب حقيقي في قاعدة البيانات، لكن مفيش أي اتصال ببوابة دفع ومفيش مبالغ بتتحول. بنحفظ آخر ٤ أرقام من الكارت فقط للعرض.",
  },
  {
    q: "إزاي أتابع طلبي؟",
    a: "من صفحة «تتبع طلب» اكتب رقم الطلب (زي TD-261215-1234) ورقم التليفون اللي استخدمته. أو سجّل الدخول وافتح «طلباتي».",
  },
  {
    q: "التوصيل بياخد قد إيه؟",
    a: "التوصيل العادي ٢ إلى ٤ أيام عمل، والسريع ٢٤ ساعة داخل المحافظة. الشحن مجاني على الطلبات فوق ٤٠٠٠ ج.م، وغيره ٦٠ ج.م عادي أو ١٢٠ ج.م سريع.",
  },
  {
    q: "أكواد الخصم بتشتغل إزاي؟",
    a: "تحط الكود في السلة وتدوس «طبّق». الكود بيتحقق من صلاحيته وحد الاستخدام والحد الأدنى للطلب. الأكواد الجاهزة في النسخة دي: TARADDOD10 (١٠٪) وWELCOME150 (١٥٠ ج.م على طلبات ١٥٠٠ ج.م وأكثر).",
  },
  {
    q: "المخزون بيتحدث؟",
    a: "أيوه. كل مقاس أو لون له مخزون منفصل، والطلب بيخصم منه في معاملة واحدة، فمستحيل يتباع نفس المقاس مرتين لو الكمية واحدة. لو حاولت تضيف كمية أكبر من المتاح هتلاقي رسالة واضحة.",
  },
  {
    q: "المنتجات حقيقية؟",
    a: "لأ، كل الأسماء والماركات والمواصفات من اختراع المشروع، والصور رسومات SVG اتعملت مخصوص للمشروع. أي تشابه مع منتجات حقيقية غير مقصود.",
  },
  {
    q: "فيه لوحة إدارة؟",
    a: "أيوه، على /admin. فيها إحصائيات، إدارة منتجات ومخزون، حالات الطلبات، وأكواد خصم. الحساب التجريبي: admin@taraddod.store / Admin#1234.",
  },
  {
    q: "الموقع شغال على الموبايل؟",
    a: "أيوه، كل الصفحات متظبطة للموبايل، والحركات بتحترم إعداد «تقليل الحركة» في نظام التشغيل.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <Breadcrumb items={[{ href: "/", label: "الرئيسية" }, { label: "الأسئلة الشائعة" }]} />
      <h1 className="mt-6 text-4xl font-extrabold">الأسئلة الشائعة</h1>
      <p className="mt-3 text-sm text-mute">كل اللي محتاج تعرفه عن الشراء والتوصيل، وكمان إيه اللي تجريبي في النسخة دي.</p>

      <div className="mt-8 divide-y divide-ink/10 border-y border-ink">
        {FAQ.map((item, index) => (
          <details key={item.q} className="group py-4" open={index === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
              <span className="text-base font-semibold">{item.q}</span>
              <span className="label transition-transform group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-mute">{item.a}</p>
          </details>
        ))}
      </div>

      <div className="mt-10 border border-ink bg-lime p-6">
        <h2 className="text-xl font-bold">لسه عندك سؤال؟</h2>
        <p className="mt-2 text-sm">ابعتلنا على البريد وهنرد في نفس اليوم.</p>
        <a href="mailto:abdalrahmanhosny2368@gmail.com" className="btn bg-ink text-paper hover:bg-paper hover:text-ink mt-4">
          abdalrahmanhosny2368@gmail.com
        </a>
      </div>

      <p className="mt-8 text-center text-sm text-mute">
        جاهز تجرب؟{" "}
        <Link href="/shop" className="font-semibold text-ink underline">
          ابدأ من المتجر
        </Link>
      </p>
    </div>
  );
}
