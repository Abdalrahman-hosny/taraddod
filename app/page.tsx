import Link from "next/link";
import { getBestSellers, getCategories, getNewArrivals } from "@/lib/catalog";
import { ProductCard } from "@/components/site/ProductCard";
import { PhotoBlock } from "@/components/photo";
import { Countdown, Reveal } from "@/components/ui";
import { SectionHead, Stars } from "@/components/bits";
import { formatEGP } from "@/lib/money";
import { nextDropAt } from "@/lib/time";

export const dynamic = "force-dynamic";

const TICKER = [
  "توصيل ٤٨ ساعة",
  "ضمان محلي",
  "دفع تجريبي",
  "إرجاع ١٤ يوم",
  "شحن مجاني فوق ٤٠٠٠ ج.م",
  "دعم من ١٠ص لـ ١٠م",
];

export default async function HomePage() {
  const categories = getCategories();
  const bestSellers = getBestSellers(4);
  const fresh = getNewArrivals(4);
  const drop = nextDropAt();
  const heroProduct = bestSellers.find((item) => item.slug === "vanta-a1") ?? bestSellers[0];

  return (
    <div>
      <section className="relative overflow-hidden border-b border-ink">
        <div className="grid-bg absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 md:grid-cols-[1.1fr_0.9fr] md:py-20">
          <div>
            <div className="mb-6 flex items-center gap-3">
              <span className="label border border-ink px-2 py-1 !text-[9px]">CAIRO · 2026</span>
              <span className="label">متجر إلكتروني كامل</span>
            </div>
            <h1 className="text-[clamp(2.2rem,6vw,4.6rem)] font-extrabold leading-[1.08]">
              صوت نضيف
              <span className="mx-3 hidden h-3 w-16 translate-y-[-0.4em] bg-lime align-middle md:inline-block md:w-24" aria-hidden="true" />
              <br />
              ومكتب مرتّب.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-mute">
              سماعات وسبيكرات وكيبورد وشواحن مختارة بعناية، بأسعار مكتوبة بوضوح. اطلب في دقيقتين، وتابع طلبك خطوة
              بخطوة من صفحة التتبع.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/shop" className="btn btn-solid">اتفرج على المتجر</Link>
              <Link href="/product/vanta-a1" className="btn btn-ghost">الأكثر مبيعًا: فانتا A1</Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-ink/15 pt-6">
              {[
                ["20", "منتج"],
                ["48 ساعة", "توصيل"],
                ["سنتان", "ضمان"],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="num text-xl font-extrabold sm:text-2xl">{value}</dt>
                  <dd className="label mt-1 leading-relaxed">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <div className="relative mx-auto max-w-md">
              <div className="absolute -start-6 -top-6 hidden h-24 w-24 border border-ink bg-lime md:block" aria-hidden="true" />
              <div className="relative border border-ink bg-card p-3 shadow-[6px_6px_0_0_#0b0b0b] md:shadow-[10px_10px_0_0_#0b0b0b]">
                {heroProduct && (
                  <Link href={`/product/${heroProduct.slug}`} className="block">
                    <PhotoBlock product={heroProduct} ratio="aspect-[4/3]" eager />
                    <div className="flex items-center justify-between px-2 pb-1 pt-3">
                      <div>
                        <p className="label">{heroProduct.brand}</p>
                        <p className="text-lg font-bold">{heroProduct.name}</p>
                      </div>
                      <p className="num text-lg font-bold">{formatEGP(heroProduct.price)}</p>
                    </div>
                  </Link>
                )}
              </div>

              <div className="absolute -bottom-6 start-2 border border-ink bg-paper px-3 py-2 md:-bottom-8 md:-start-4 md:px-4 md:py-3">
                <Stars rating={5} count={10} />
                <p className="mt-1 text-xs text-mute">تقييمات من عملاء تجريبيين</p>
              </div>

              <div className="absolute -end-5 -top-6 hidden rotate-6 border border-ink bg-ink px-3 py-2 text-center text-lime md:block">
                <p className="text-sm font-bold leading-none">ضمان سنتين</p>
                <p className="label mt-1 !text-lime/70">2Y WARRANTY</p>
              </div>
            </div>
          </div>
        </div>

        <div className="marquee relative border-t border-ink bg-ink py-3 text-paper">
          <div className="marquee-track">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {TICKER.map((item) => (
                  <span key={`${copy}-${item}`} className="label flex items-center gap-6 px-6 !text-paper">
                    {item}
                    <span className="text-lime" aria-hidden="true">✳</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-16">
        <SectionHead index="01 / التصنيفات" title="ابتدئ من اللي محتاجه" href="/shop" desc="خمسة تصنيفات، كل واحد فيه منتجات مختارة ومواصفات مكتوبة بالكامل." />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((category, index) => (
            <Reveal key={category.slug} delay={index * 60}>
              <Link href={`/shop?category=${category.slug}`} className="group relative flex h-full flex-col justify-between border border-ink/15 bg-card p-4 transition-colors hover:border-ink hover:bg-ink hover:text-paper">
                <div className="flex items-start justify-between">
                  <span className="label group-hover:!text-paper/60">{String(index + 1).padStart(2, "0")}</span>
                  <span className="label group-hover:!text-paper/60">{category.count} منتج</span>
                </div>
                <div className="relative my-4 h-28 w-full overflow-hidden bg-white">
                  {category.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={category.photo} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
                  ) : null}
                  <span className="pointer-events-none absolute inset-x-0 bottom-0 h-1" style={{ background: index % 2 === 0 ? "#d8ff3e" : "#1f3bff" }} aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">{category.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-mute group-hover:text-paper/70">{category.tagline}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16">
        <SectionHead index="02 / الأكثر مبيعًا" title="اللي الناس بتشتريه فعلًا" href="/shop?sort=popular" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((product, index) => (
            <Reveal key={product.id} delay={index * 70}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </section>
      <section className="border-y border-ink bg-ink text-paper">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-14 md:grid-cols-2">
          <div>
            <p className="label !text-lime">03 / دفعة الأسبوع</p>
            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">كل جمعة ٩ بالليل، دفعة بأسعار أقل ٢٤ ساعة بس.</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-paper/70">
              الكميات محدودة والمخزون بيتحدث لحظيًا. سجّل حسابك عشان تلاقي طلباتك ودفعاتك في مكان واحد.
            </p>
            <div className="mt-6"><Countdown target={drop} /></div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/shop?sort=price-asc" className="btn btn-lime">شوف أرخص المنتجات</Link>
              <Link href="/account/register" className="btn border-paper/40 text-paper hover:bg-paper hover:text-ink">اعمل حساب</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {fresh.slice(0, 2).map((product) => (
              <Link key={product.id} href={`/product/${product.slug}`} className="group border border-paper/20 p-3 transition-colors hover:border-lime">
                <PhotoBlock product={product} ratio="aspect-square" />
                <p className="mt-3 text-sm font-semibold group-hover:text-lime">{product.name}</p>
                <p className="num text-xs text-paper/60">{formatEGP(product.price)}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-16">
        <SectionHead index="04 / وصل حديثًا" title="أحدث ما وصل المخزن" href="/shop?sort=newest" />
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
          {fresh.map((product) => (
            <div key={product.id} className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-[23.5%]">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16">
        <div className="grid gap-px border border-ink bg-ink sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["01", "دفع تجريبي آمن", "بيانات الكارت بتتحقق على السيرفر، ومفيش أي رقم كارت بيتخزن، آخر ٤ أرقام بس."],
            ["02", "مخزون حقيقي", "كل مقاس أو لون له مخزون منفصل، والطلب بيخصم منه في معاملة واحدة عشان مفيش بيع مضاعف."],
            ["03", "تتبع واضح", "كل طلب له صفحة بحالته وتاريخ محطاته، وتقدر تدخلها برقم الطلب والتليفون."],
            ["04", "لوحة إدارة", "تعديل منتجات ومخزون، متابعة الطلبات، وأكواد خصم، كلها من لوحة واحدة محمية."],
          ].map(([index, title, body]) => (
            <div key={index} className="bg-paper p-6">
              <p className="label">{index}</p>
              <h3 className="mt-3 text-lg font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mute">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-8">
        <div className="flex flex-col items-start justify-between gap-6 border border-ink bg-lime p-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-extrabold md:text-3xl">جاهز تجرب الشراء كله من الأول للآخر؟</h2>
            <p className="mt-2 text-sm">ضيف منتج، استخدم كود <span className="font-mono font-bold">TARADDOD10</span>، وكمّل الدفع التجريبي.</p>
          </div>
          <Link href="/shop" className="btn bg-ink text-paper hover:bg-paper hover:text-ink">ابدأ من المتجر</Link>
        </div>
      </section>
    </div>
  );
}
