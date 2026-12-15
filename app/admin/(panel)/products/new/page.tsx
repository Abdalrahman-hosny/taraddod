import Link from "next/link";
import { getCategories } from "@/lib/catalog";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default function NewProductPage() {
  const categories = getCategories();

  return (
    <div className="space-y-5">
      <div>
        <Link href="/admin/products" className="label hover:text-ink">← المنتجات</Link>
        <h2 className="mt-2 text-2xl font-extrabold">منتج جديد</h2>
        <p className="label mt-1">بيتحفظ في قاعدة البيانات فورًا ويظهر في المتجر لو حالته «معروض».</p>
      </div>
      <ProductForm categories={categories.map((category) => ({ slug: category.slug, name: category.name }))} />
    </div>
  );
}
