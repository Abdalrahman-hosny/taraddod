import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getProductById } from "@/lib/catalog";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/site/ProductCard";
import { Breadcrumb } from "@/components/bits";

export const metadata: Metadata = { title: "المفضلة" };
export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const user = await getSessionUser();
  if (!user) redirect("/account/login?next=/account/wishlist");

  const rows = db
    .prepare("SELECT product_id FROM wishlist WHERE user_id = ? ORDER BY created_at DESC")
    .all(user.id) as { product_id: number }[];
  const products = rows.map((row) => getProductById(row.product_id)).filter((product) => product !== null);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Breadcrumb items={[{ href: "/", label: "الرئيسية" }, { href: "/account", label: "حسابي" }, { label: "المفضلة" }]} />
      <h1 className="mt-6 text-4xl font-extrabold">المفضلة</h1>
      <p className="mt-2 text-sm text-mute">{products.length} منتج محفوظ.</p>

      {products.length === 0 ? (
        <div className="mt-8 border border-dashed border-ink/30 p-12 text-center">
          <p className="text-sm text-mute">لسه محفظتش حاجة. دوس على «المفضلة» في صفحة أي منتج.</p>
          <Link href="/shop" className="btn btn-solid mt-4">اتفرج على المتجر</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
