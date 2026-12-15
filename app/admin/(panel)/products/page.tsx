import Link from "next/link";
import { listProducts } from "@/lib/catalog";
import { ProductRowActions } from "@/components/admin/ProductRowActions";
import { formatEGP } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const params = await searchParams;
  const result = listProducts({ q: params.q, includeInactive: true, perPage: 24, page: Number(params.page ?? 1) || 1 });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold">المنتجات</h2>
          <p className="label mt-1">{result.total} منتج (بما فيها المؤرشف)</p>
        </div>
        <div className="flex gap-2">
          <form action="/admin/products" className="flex gap-2">
            <input name="q" defaultValue={params.q ?? ""} className="field w-40" placeholder="بحث" aria-label="بحث في المنتجات" />
            <button type="submit" className="btn">بحث</button>
          </form>
          <Link href="/admin/products/new" className="btn btn-solid">+ منتج جديد</Link>
        </div>
      </div>

      <div className="overflow-x-auto border border-ink/15 bg-card">
        <table className="w-full text-sm">
          <thead className="bg-ink text-paper">
            <tr>
              <th className="label px-3 py-2 text-start !text-paper/70">المنتج</th>
              <th className="label px-3 py-2 text-start !text-paper/70">التصنيف</th>
              <th className="label px-3 py-2 text-start !text-paper/70">السعر</th>
              <th className="label px-3 py-2 text-start !text-paper/70">المخزون</th>
              <th className="label px-3 py-2 text-start !text-paper/70">الحالة</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {result.items.map((product) => (
              <tr key={product.id} className="border-b border-ink/5 hover:bg-ink/[0.03]">
                <td className="px-3 py-2">
                  <Link href={`/admin/products/${product.id}`} className="font-semibold hover:underline">{product.name}</Link>
                  <span className="label ms-2">{product.latin}</span>
                </td>
                <td className="px-3 py-2 text-xs">{product.categoryName}</td>
                <td className="num px-3 py-2">{formatEGP(product.price)}</td>
                <td className={`num px-3 py-2 ${product.stock === 0 ? "text-red-700" : product.stock <= 6 ? "text-amber-700" : ""}`}>
                  {product.stock}
                </td>
                <td className="px-3 py-2">
                  <span className={`label border px-2 py-1 ${product.active ? "border-ink bg-lime !text-ink" : "border-ink/25"}`}>
                    {product.active ? "معروض" : "مؤرشف"}
                  </span>
                </td>
                <td className="px-3 py-2">
                  <div className="flex items-center justify-end gap-2">
                    <Link href={`/admin/products/${product.id}`} className="label border border-ink/20 px-2 py-1 hover:border-ink hover:text-ink">
                      تعديل
                    </Link>
                    <ProductRowActions productId={product.id} active={product.active} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
