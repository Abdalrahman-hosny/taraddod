"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product } from "@/lib/types";

const ART_KINDS = ["headphones", "earbuds", "speaker", "keyboard", "mouse", "mat", "mic", "watch", "band", "charger", "hub", "cable"];

type VariantDraft = { id?: number; label: string; stock: number; priceDelta: number; swatch?: string | null };

export function ProductForm({
  categories,
  product,
}: {
  categories: { slug: string; name: string }[];
  product?: Product;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: product?.name ?? "",
    latin: product?.latin ?? "",
    brand: product?.brand ?? "",
    category: product?.category ?? categories[0]?.slug ?? "audio",
    tagline: product?.tagline ?? "",
    description: product?.description ?? "",
    price: product ? product.price / 100 : 0,
    comparePrice: product?.comparePrice ? product.comparePrice / 100 : 0,
    badge: product?.badge ?? "",
    art: product?.art ?? "headphones",
    accent: product?.accent ?? "#d8ff3e",
    active: product ? product.active : 1,
  });
  const [variants, setVariants] = useState<VariantDraft[]>(
    product
      ? product.variants.map((variant) => ({ id: variant.id, label: variant.label, stock: variant.stock, priceDelta: variant.priceDelta, swatch: variant.swatch }))
      : [{ label: "قياسي", stock: 10, priceDelta: 0, swatch: "#0b0b0b" }]
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setMessage("");

    const payload = {
      ...form,
      price: Math.round(Number(form.price) * 100),
      comparePrice: form.comparePrice ? Math.round(Number(form.comparePrice) * 100) : null,
      badge: form.badge || null,
      variants: variants.map((variant) => ({
        ...(variant.id ? { id: variant.id } : {}),
        label: variant.label,
        stock: Number(variant.stock),
        priceDelta: Math.round(Number(variant.priceDelta) * 100),
        swatch: variant.swatch ?? null,
      })),
    };

    const response = await fetch(product ? `/api/admin/products/${product.id}` : "/api/admin/products", {
      method: product ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string>; slug?: string };
    setBusy(false);
    if (!response.ok) {
      setErrors(data.fields ?? {});
      setMessage(data.error ?? "تعذّر الحفظ");
      return;
    }
    setMessage("اتحفظ ✓");
    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {message && (
        <p className={`border px-3 py-2 text-sm ${message.includes("✓") ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-red-300 bg-red-50 text-red-800"}`}>
          {message}
        </p>
      )}

      <section className="border border-ink/15 bg-card p-5">
        <h3 className="text-lg font-bold">البيانات الأساسية</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="p-name">الاسم بالعربي</label>
            <input id="p-name" className="field" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            {errors.name && <p className="field-error">{errors.name}</p>}
          </div>
          <div>
            <label className="field-label" htmlFor="p-latin">الاسم اللاتيني</label>
            <input id="p-latin" className="field" value={form.latin} onChange={(event) => setForm({ ...form, latin: event.target.value })} />
          </div>
          <div>
            <label className="field-label" htmlFor="p-brand">الماركة</label>
            <input id="p-brand" className="field" value={form.brand} onChange={(event) => setForm({ ...form, brand: event.target.value })} />
            {errors.brand && <p className="field-error">{errors.brand}</p>}
          </div>
          <div>
            <label className="field-label" htmlFor="p-category">التصنيف</label>
            <select id="p-category" className="field" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
              {categories.map((category) => (
                <option key={category.slug} value={category.slug}>{category.name}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="p-tagline">سطر تعريفي</label>
            <input id="p-tagline" className="field" value={form.tagline} onChange={(event) => setForm({ ...form, tagline: event.target.value })} />
            {errors.tagline && <p className="field-error">{errors.tagline}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="field-label" htmlFor="p-description">الوصف</label>
            <textarea id="p-description" className="field min-h-28" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
            {errors.description && <p className="field-error">{errors.description}</p>}
          </div>
        </div>
      </section>

      <section className="border border-ink/15 bg-card p-5">
        <h3 className="text-lg font-bold">السعر والعرض</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className="field-label" htmlFor="p-price">السعر (ج.م)</label>
            <input id="p-price" type="number" min={1} step="0.01" className="field" value={form.price} onChange={(event) => setForm({ ...form, price: Number(event.target.value) })} />
            {errors.price && <p className="field-error">{errors.price}</p>}
          </div>
          <div>
            <label className="field-label" htmlFor="p-compare">قبل الخصم (اختياري)</label>
            <input id="p-compare" type="number" min={0} step="0.01" className="field" value={form.comparePrice} onChange={(event) => setForm({ ...form, comparePrice: Number(event.target.value) })} />
          </div>
          <div>
            <label className="field-label" htmlFor="p-badge">شريط (اختياري)</label>
            <input id="p-badge" className="field" value={form.badge} onChange={(event) => setForm({ ...form, badge: event.target.value })} placeholder="جديد / عرض" />
          </div>
          <div>
            <label className="field-label" htmlFor="p-art">شكل المنتج</label>
            <select id="p-art" className="field" value={form.art} onChange={(event) => setForm({ ...form, art: event.target.value })}>
              {ART_KINDS.map((kind) => (
                <option key={kind} value={kind}>{kind}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="p-accent">لون التمييز</label>
            <input id="p-accent" type="color" className="field h-10 p-1" value={form.accent} onChange={(event) => setForm({ ...form, accent: event.target.value })} />
          </div>
          <div>
            <label className="field-label" htmlFor="p-active">الحالة</label>
            <select id="p-active" className="field" value={form.active} onChange={(event) => setForm({ ...form, active: Number(event.target.value) })}>
              <option value={1}>معروض</option>
              <option value={0}>مؤرشف</option>
            </select>
          </div>
        </div>
      </section>

      <section className="border border-ink/15 bg-card p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">الاختيارات والمخزون</h3>
          <button
            type="button"
            className="label border border-ink/25 px-2 py-1 hover:border-ink hover:text-ink"
            onClick={() => setVariants([...variants, { label: "لون جديد", stock: 0, priceDelta: 0, swatch: "#0b0b0b" }])}
          >
            + اختيار
          </button>
        </div>
        <div className="mt-3 space-y-2">
          {variants.map((variant, index) => (
            <div key={variant.id ?? index} className="grid items-end gap-2 border border-ink/10 p-2 sm:grid-cols-[1fr_100px_120px_40px]">
              <div>
                <label className="field-label">الاسم</label>
                <input
                  className="field"
                  value={variant.label}
                  onChange={(event) => setVariants(variants.map((item, i) => (i === index ? { ...item, label: event.target.value } : item)))}
                />
              </div>
              <div>
                <label className="field-label">المخزون</label>
                <input
                  type="number"
                  min={0}
                  className="field"
                  value={variant.stock}
                  onChange={(event) => setVariants(variants.map((item, i) => (i === index ? { ...item, stock: Number(event.target.value) } : item)))}
                />
              </div>
              <div>
                <label className="field-label">فرق سعر (ج.م)</label>
                <input
                  type="number"
                  min={0}
                  className="field"
                  value={variant.priceDelta / 100}
                  onChange={(event) => setVariants(variants.map((item, i) => (i === index ? { ...item, priceDelta: Number(event.target.value) * 100 } : item)))}
                />
              </div>
              <button
                type="button"
                className="label border border-ink/20 px-2 py-2 hover:border-ink hover:text-ink"
                onClick={() => setVariants(variants.filter((_, i) => i !== index))}
                disabled={variants.length === 1}
                aria-label="شيل الاختيار"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="flex gap-2">
        <button type="submit" className="btn btn-solid" disabled={busy}>
          {busy ? "بيحفظ…" : product ? "حفظ التعديلات" : "إضافة المنتج"}
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => router.push("/admin/products")}>
          إلغاء
        </button>
      </div>
    </form>
  );
}
