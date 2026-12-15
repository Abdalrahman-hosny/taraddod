import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProductBySlug, getRelatedProducts, getReviews } from "@/lib/catalog";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { ProductGallery } from "@/components/product/ProductGallery";
import { BuyBox } from "@/components/product/BuyBox";
import { ReviewForm } from "@/components/product/ReviewForm";
import { ProductCard } from "@/components/site/ProductCard";
import { Breadcrumb, SectionHead, Stars } from "@/components/bits";
import { formatDate } from "@/lib/time";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "منتج غير موجود" };
  return { title: product.name, description: product.tagline };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product || !product.active) notFound();

  const reviews = getReviews(product.id);
  const related = getRelatedProducts(product, 3);
  const user = await getSessionUser();
  const saved = user
    ? Boolean(db.prepare("SELECT 1 FROM wishlist WHERE user_id = ? AND product_id = ?").get(user.id, product.id))
    : false;
  const myReview = user ? reviews.find((review) => review.author === user.name) : undefined;
  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((review) => review.rating === star).length,
  }));

  return (
    <div className="mx-auto max-w-7xl px-5 py-10">
      <Breadcrumb
        items={[
          { href: "/", label: "الرئيسية" },
          { href: "/shop", label: "المتجر" },
          { href: `/shop?category=${product.category}`, label: product.categoryName },
          { label: product.name },
        ]}
      />

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1fr]">
        <ProductGallery product={product} />

        <div>
          <div className="flex items-center gap-3">
            <span className="label border border-ink px-2 py-1">{product.brand}</span>
            <Stars rating={product.rating} count={product.reviewCount} />
          </div>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight">{product.name}</h1>
          <p className="label mt-2">{product.latin}</p>
          <p className="mt-4 text-base leading-relaxed text-mute">{product.tagline}</p>

          <div className="mt-6 border-t border-ink/15 pt-6">
            <BuyBox product={product} signedIn={Boolean(user)} saved={saved} />
          </div>
        </div>
      </div>

      <div className="mt-16 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <section>
          <h2 className="text-2xl font-bold">عن المنتج</h2>
          <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-ink/80">{product.description}</p>
        </section>

        <section>
          <h2 className="text-2xl font-bold">المواصفات</h2>
          <dl className="mt-4 divide-y divide-ink/10 border border-ink/15 bg-card">
            {product.specs.map(([key, value]) => (
              <div key={key} className="flex items-start justify-between gap-4 px-4 py-3">
                <dt className="label pt-1">{key}</dt>
                <dd className="text-sm font-medium">{value}</dd>
              </div>
            ))}
            <div className="flex items-start justify-between gap-4 px-4 py-3">
              <dt className="label pt-1">الكود</dt>
              <dd className="font-mono text-xs">{product.variants[0]?.sku}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="mt-16">
        <SectionHead index="تقييمات" title={`آراء العملاء (${reviews.length})`} />
        <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
          <div className="border border-ink/15 bg-card p-5">
            <p className="num text-5xl font-extrabold">{product.rating || "—"}</p>
            <Stars rating={product.rating} />
            <div className="mt-4 space-y-1">
              {distribution.map((row) => (
                <div key={row.star} className="flex items-center gap-2 text-xs">
                  <span className="num w-4">{row.star}</span>
                  <div className="h-1.5 flex-1 bg-ink/10">
                    <div
                      className="h-full bg-ink"
                      style={{ width: `${reviews.length ? (row.count / reviews.length) * 100 : 0}%` }}
                    />
                  </div>
                  <span className="num w-5 text-end text-mute">{row.count}</span>
                </div>
              ))}
            </div>
            <div className="mt-5">
              <ReviewForm productId={product.id} signedIn={Boolean(user)} existing={Boolean(myReview)} />
            </div>
          </div>

          <div className="space-y-3">
            {reviews.length === 0 && <p className="text-sm text-mute">مفيش تقييمات على المنتج ده لسه.</p>}
            {reviews.map((review) => (
              <article key={review.id} className="border border-ink/15 bg-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-bold">{review.author}</p>
                  <span className="label">{formatDate(review.createdAt)}</span>
                </div>
                <Stars rating={review.rating} />
                <p className="mt-2 text-sm leading-relaxed text-ink/80">{review.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-16">
          <SectionHead index="ممكن يعجبك" title="منتجات قريبة" href={`/shop?category=${product.category}`} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-16 border border-ink bg-card p-6">
        <p className="label">ملاحظة</p>
        <p className="mt-2 text-sm text-mute">
          كل المنتجات هنا خيالية، والأسماء والماركات من اختراع المشروع. أي تشابه مع منتجات حقيقية غير مقصود.
        </p>
        <Link href="/shop" className="btn mt-4">
          رجّع للمتجر
        </Link>
      </div>
    </div>
  );
}
