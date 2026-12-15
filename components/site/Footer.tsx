import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-ink bg-ink text-paper">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center border border-lime text-lime">
              <span className="text-lg font-bold leading-none">ت</span>
            </span>
            <div>
              <p className="text-xl font-extrabold">تَرَدُّد</p>
              <p className="label !text-paper/50">TARADDOD STORE</p>
            </div>
          </div>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-paper/70">
            متجر مصري لعتاد الصوت والمكتب: سماعات، سبيكرات، كيبورد، وشواحن. مشروع كامل من الواجهة للباك إند
            بلوحة إدارة، من أعمال عبدالرحمن حسني.
          </p>
        </div>
        <div>
          <p className="label !text-paper/50">المتجر</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/shop" className="hover:text-lime">كل المنتجات</Link></li>
            <li><Link href="/shop?category=audio" className="hover:text-lime">سماعات</Link></li>
            <li><Link href="/shop?category=desk" className="hover:text-lime">عتاد المكتب</Link></li>
            <li><Link href="/shop?category=power" className="hover:text-lime">شواحن ووصلات</Link></li>
          </ul>
        </div>
        <div>
          <p className="label !text-paper/50">الحساب</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><Link href="/account" className="hover:text-lime">حسابي</Link></li>
            <li><Link href="/account/orders" className="hover:text-lime">طلباتي</Link></li>
            <li><Link href="/track" className="hover:text-lime">تتبع طلب</Link></li>
            <li><Link href="/faq" className="hover:text-lime">الأسئلة الشائعة</Link></li>
          </ul>
        </div>
        <div>
          <p className="label !text-paper/50">تواصل</p>
          <ul className="mt-4 space-y-2 text-sm">
            <li><a href="mailto:abdalrahmanhosny2368@gmail.com" className="hover:text-lime">abdalrahmanhosny2368@gmail.com</a></li>
            <li><a href="https://github.com/Abdalrahman-hosny" className="hover:text-lime">GitHub</a></li>
            <li><Link href="/admin" className="hover:text-lime">لوحة الإدارة</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-paper/15 px-5 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <p className="label !text-paper/50">© 2026 تردد — بيانات تجريبية بالكامل، مفيش منتجات حقيقية ولا مدفوعات</p>
          <p className="label !text-paper/50">NEXT.JS · REACT · TAILWIND · SQLITE</p>
        </div>
      </div>
    </footer>
  );
}
