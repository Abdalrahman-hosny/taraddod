import Link from "next/link";
import { notFound } from "next/navigation";
import { getCategories, getProductById } from "@/lib/catalog";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProductById(Number(id));
  if (!product) notFound();
  const categories = getCategories();

  return (
    <div className="space-y-5">
      <div>
        <Link href="/admin/products" className="label hover:text-ink">← المنتجات</Link>
        <h2 className="mt-2 text-2xl font-extrabold">{product.name}</h2>
        <p className="label mt-1">
          {product.latin} · {product.variants.length} اختيار · <Link href={`/product/${product.slug}`} className="underline">شوفه في المتجر</Link>
        </p>
      </div>
      <ProductForm
        categories={categories.map((category) => ({ slug: category.slug, name: category.name }))}
        product={product}
      />
    </div>
  );
}
