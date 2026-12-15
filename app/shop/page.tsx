import Link from "next/link";
import type { Metadata } from "next";
import { getBrands, getCategories, listProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/site/ProductCard";
import { Breadcrumb } from "@/components/bits";
import { Reveal } from "@/components/ui";

export const metadata: Metadata = {
  title: "المتجر",
  description: "كل منتجات تردد: سماعات، سبيكرات، عتاد مكتب، ساعات، وشواحن مع فلترة بالسعر والتصنيف.",
};

export const dynamic = "force-dynamic";

type Params = { q?: string; category?: string; sort?: string; max?: string; page?: string; brand?: string };

const SORTS = [
  { value: "newest", label: "الأحدث" },
  { value: "popular", label: "الأكثر مبيعًا" },
  { value: "price-asc", label: "الأرخص" },
  { value: "price-desc", label: "الأغلى" },
  { value: "rating", label: "الأعلى تقييمًا" },
];

const PRICE_CAPS = [
  { value: "", label: "كل الأسعار" },
  { value: "150000", label: "أقل من ١٥٠٠" },
  { value: "350000", label: "أقل من ٣٥٠٠" },
  { value: "600000", label: "أقل من ٦٠٠٠" },
];

function buildHref(current: Params, patch: Partial<Params>) {
  const merged: Record<string, string | undefined> = { ...current, ...patch };
  merged.page = patch.page ?? "";
  const query = Object.entries(merged)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
    .join("&");
  return query ? `/shop?${query}` : "/shop";
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const page = Number(params.page ?? 1) || 1;
  const result = listProducts({
    q: params.q,
    category: params.category,
    brand: params.brand,
    max: params.max ? Number(params.max) : undefined,
    sort: params.sort,
    page,
    perPage: 9,
  });
  const categories = getCategories();
  const brands = getBrands();
  const activeCategory = categories.find((category) => category.slug === params.category);

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <Breadcrumb items={[{ href: "/", label: "الرئيسية" }, { label: activeCategory?.name ?? "المتجر" }]} />

      <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-6">
        <div>
          <h1 className="text-4xl font-extrabold">{activeCategory ? activeCategory.name : "كل المنتجات"}</h1>
          <p className="mt-2 max-w-xl text-sm text-mute">
            {activeCategory ? activeCategory.tagline : "فلتر بالتصنيف أو السعر، ورتّب النتائج زي ما يريحك."}
          </p>
        </div>
        <p className="label">{result.total} منتج</p>
      </div>

      <div className="mt-6 space-y-3 lg:hidden">
        <form action="/shop" className="flex gap-2">
          <input name="q" defaultValue={params.q ?? ""} className="field" placeholder="اسم المنتج أو الماركة" aria-label="بحث" />
          {params.category && <input type="hidden" name="category" value={params.category} />}
          <button type="submit" className="btn shrink-0">بحث</button>
        </form>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Link href={buildHref(params, { category: "" })} className={`label shrink-0 border px-3 py-2 ${!params.category ? "border-ink bg-ink text-paper" : "border-ink/25"}`}>
            الكل
          </Link>
          {categories.map((category) => (
            <Link key={category.slug} href={buildHref(params, { category: category.slug })} className={`label shrink-0 border px-3 py-2 ${params.category === category.slug ? "border-ink bg-ink text-paper" : "border-ink/25"}`}>
              {category.name}
            </Link>
          ))}
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {SORTS.map((sort) => (
            <Link key={sort.value} href={buildHref(params, { sort: sort.value })} className={`label shrink-0 border px-3 py-2 ${(params.sort ?? "newest") === sort.value ? "border-ink bg-lime text-ink" : "border-ink/25"}`}>
              {sort.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="hidden space-y-6 lg:block">
          <form action="/shop" className="space-y-2">
            <label className="field-label" htmlFor="q">بحث</label>
            <input id="q" name="q" defaultValue={params.q ?? ""} className="field" placeholder="اسم المنتج أو الماركة" />
            {params.category && <input type="hidden" name="category" value={params.category} />}
            <button type="submit" className="btn w-full">طبّق البحث</button>
          </form>

          <div>
            <p className="field-label">التصنيف</p>
            <ul className="space-y-1">
              <li>
                <Link href={buildHref(params, { category: "" })} className={`block border-b border-ink/10 py-2 text-sm ${!params.category ? "font-bold" : "text-mute hover:text-ink"}`}>
                  كل التصنيفات
                </Link>
              </li>
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link href={buildHref(params, { category: category.slug })} className={`flex items-center justify-between border-b border-ink/10 py-2 text-sm ${params.category === category.slug ? "font-bold" : "text-mute hover:text-ink"}`}>
                    <span>{category.name}</span>
                    <span className="label">{category.count}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="field-label">السعر</p>
            <ul className="space-y-1">
              {PRICE_CAPS.map((cap) => (
                <li key={cap.label}>
                  <Link href={buildHref(params, { max: cap.value })} className={`block border-b border-ink/10 py-2 text-sm ${(params.max ?? "") === cap.value ? "font-bold" : "text-mute hover:text-ink"}`}>
                    {cap.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="field-label">الماركة</p>
            <div className="flex flex-wrap gap-2">
              {brands.map((brand) => (
                <Link
                  key={brand}
                  href={buildHref(params, { brand: params.brand === brand ? "" : brand })}
                  className={`label border px-2 py-1 ${params.brand === brand ? "border-ink bg-ink text-paper" : "border-ink/25 hover:border-ink"}`}
                >
                  {brand}
                </Link>
              ))}
            </div>
          </div>
        </aside>

        <section>
          <div className="mb-4 hidden flex-wrap items-center gap-2 border border-ink/15 bg-card px-3 py-2 lg:flex">
            <span className="label me-1">ترتيب</span>
            {SORTS.map((sort) => (
              <Link
                key={sort.value}
                href={buildHref(params, { sort: sort.value })}
                className={`label border px-2 py-1 ${(params.sort ?? "newest") === sort.value ? "border-ink bg-lime text-ink" : "border-transparent hover:border-ink/30"}`}
              >
                {sort.label}
              </Link>
            ))}
          </div>

          {result.items.length === 0 ? (
            <div className="border border-dashed border-ink/30 p-12 text-center">
              <p className="text-lg font-bold">مفيش نتائج مطابقة</p>
              <p className="mt-2 text-sm text-mute">جرّب تشيل فلتر أو تدوّر بكلمة أعم.</p>
              <Link href="/shop" className="btn mt-6">رجّع كل المنتجات</Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {result.items.map((product, index) => (
                <Reveal key={product.id} delay={index * 40}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          )}

          {result.pages > 1 && (
            <nav className="mt-8 flex items-center justify-center gap-2" aria-label="ترقيم الصفحات">
              {Array.from({ length: result.pages }, (_, index) => index + 1).map((pageNumber) => (
                <Link
                  key={pageNumber}
                  href={buildHref(params, { page: String(pageNumber) })}
                  aria-current={pageNumber === result.page ? "page" : undefined}
                  className={`num border px-3 py-1.5 text-sm ${pageNumber === result.page ? "border-ink bg-ink text-paper" : "border-ink/25 hover:border-ink"}`}
                >
                  {pageNumber}
                </Link>
              ))}
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
