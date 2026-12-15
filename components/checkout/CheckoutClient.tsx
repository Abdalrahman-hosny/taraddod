"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { PhotoThumb } from "@/components/photo";
import { formatEGP, shippingFor } from "@/lib/money";
import { GOVERNORATES, type CartView } from "@/lib/types";

type Props = { cart: CartView; defaults: { name: string; email: string; phone: string } };

const EMPTY = { number: "", expiry: "", cvv: "", holder: "" };

export function CheckoutClient({ cart, defaults }: Props) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: defaults.name,
    email: defaults.email,
    phone: defaults.phone,
    governorate: "بني سويف",
    city: "",
    address: "",
    notes: "",
    shippingMethod: "standard" as "standard" | "express",
  });
  const [card, setCard] = useState(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "busy">("idle");
  const [topError, setTopError] = useState("");

  const shipping = useMemo(() => shippingFor(form.shippingMethod, cart.subtotal), [form.shippingMethod, cart.subtotal]);
  const total = Math.max(0, cart.subtotal - cart.discount) + shipping;

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function fillDemoCard() {
    setCard({ number: "4242 4242 4242 4242", expiry: "12/30", cvv: "123", holder: form.name || "عميل تجريبي" });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("busy");
    setErrors({});
    setTopError("");

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, card }),
    });
    const data = (await response.json().catch(() => ({}))) as {
      number?: string;
      error?: string;
      fields?: Record<string, string>;
    };

    if (!response.ok) {
      setStatus("idle");
      setErrors(data.fields ?? {});
      setTopError(data.error ?? "حصلت مشكلة في الطلب، جرّب تاني");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    router.push(`/orders/${data.number}?phone=${encodeURIComponent(form.phone)}`);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_360px]" noValidate>
      <div className="space-y-6">
        {topError && (
          <div role="alert" className="shake border border-red-700 bg-red-50 px-4 py-3 text-sm text-red-800">
            {topError}
          </div>
        )}

        <section className="border border-ink/15 bg-card p-5">
          <h2 className="text-lg font-bold">١. بيانات التواصل</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="name">الاسم بالكامل</label>
              <input id="name" className="field" value={form.name} onChange={(event) => update("name", event.target.value)} aria-invalid={Boolean(errors.name)} required />
              {errors.name && <p className="field-error">{errors.name}</p>}
            </div>
            <div>
              <label className="field-label" htmlFor="phone">رقم التليفون</label>
              <input id="phone" className="field" value={form.phone} onChange={(event) => update("phone", event.target.value)} placeholder="01xxxxxxxxx" inputMode="tel" aria-invalid={Boolean(errors.phone)} required />
              {errors.phone && <p className="field-error">{errors.phone}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="email">البريد الإلكتروني</label>
              <input id="email" type="email" className="field" value={form.email} onChange={(event) => update("email", event.target.value)} aria-invalid={Boolean(errors.email)} required />
              {errors.email && <p className="field-error">{errors.email}</p>}
            </div>
          </div>
        </section>

        <section className="border border-ink/15 bg-card p-5">
          <h2 className="text-lg font-bold">٢. عنوان التوصيل</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="governorate">المحافظة</label>
              <select id="governorate" className="field" value={form.governorate} onChange={(event) => update("governorate", event.target.value)}>
                {GOVERNORATES.map((governorate) => (
                  <option key={governorate} value={governorate}>{governorate}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="city">المدينة / المركز</label>
              <input id="city" className="field" value={form.city} onChange={(event) => update("city", event.target.value)} aria-invalid={Boolean(errors.city)} required />
              {errors.city && <p className="field-error">{errors.city}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="address">العنوان بالتفصيل</label>
              <textarea id="address" className="field min-h-20" value={form.address} onChange={(event) => update("address", event.target.value)} placeholder="الشارع، رقم العمارة، الدور، علامة مميزة" aria-invalid={Boolean(errors.address)} required />
              {errors.address && <p className="field-error">{errors.address}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="notes">ملاحظات للمندوب (اختياري)</label>
              <input id="notes" className="field" value={form.notes} onChange={(event) => update("notes", event.target.value)} />
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              { value: "standard", title: "توصيل عادي", note: "٢ إلى ٤ أيام عمل", fee: shippingFor("standard", cart.subtotal) },
              { value: "express", title: "توصيل سريع", note: "٢٤ ساعة داخل المحافظة", fee: shippingFor("express", cart.subtotal) },
            ].map((option) => (
              <label
                key={option.value}
                className={`flex cursor-pointer items-start gap-3 border p-3 ${form.shippingMethod === option.value ? "border-ink bg-lime/30" : "border-ink/20"}`}
              >
                <input
                  type="radio"
                  name="shippingMethod"
                  value={option.value}
                  checked={form.shippingMethod === option.value}
                  onChange={() => setForm((current) => ({ ...current, shippingMethod: option.value as "standard" | "express" }))}
                  className="mt-1"
                />
                <span className="flex-1">
                  <span className="block text-sm font-semibold">{option.title}</span>
                  <span className="label">{option.note}</span>
                </span>
                <span className="num text-sm font-bold">{option.fee === 0 ? "مجاني" : formatEGP(option.fee)}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="border border-ink/15 bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">٣. الدفع</h2>
            <span className="label border border-ink bg-lime px-2 py-1 !text-ink">بيانات تجريبية — مفيش فلوس بتتحول</span>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="card-number">رقم الكارت</label>
              <input id="card-number" className="field font-mono" value={card.number} onChange={(event) => setCard({ ...card, number: event.target.value })} placeholder="4242 4242 4242 4242" inputMode="numeric" aria-invalid={Boolean(errors["card.number"])} required />
              {errors["card.number"] && <p className="field-error">{errors["card.number"]}</p>}
            </div>
            <div>
              <label className="field-label" htmlFor="card-expiry">تاريخ الانتهاء</label>
              <input id="card-expiry" className="field font-mono" value={card.expiry} onChange={(event) => setCard({ ...card, expiry: event.target.value })} placeholder="MM/YY" aria-invalid={Boolean(errors["card.expiry"])} required />
              {errors["card.expiry"] && <p className="field-error">{errors["card.expiry"]}</p>}
            </div>
            <div>
              <label className="field-label" htmlFor="card-cvv">CVV</label>
              <input id="card-cvv" className="field font-mono" value={card.cvv} onChange={(event) => setCard({ ...card, cvv: event.target.value })} placeholder="123" inputMode="numeric" aria-invalid={Boolean(errors["card.cvv"])} required />
              {errors["card.cvv"] && <p className="field-error">{errors["card.cvv"]}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="field-label" htmlFor="card-holder">اسم حامل الكارت</label>
              <input id="card-holder" className="field" value={card.holder} onChange={(event) => setCard({ ...card, holder: event.target.value })} aria-invalid={Boolean(errors["card.holder"])} required />
              {errors["card.holder"] && <p className="field-error">{errors["card.holder"]}</p>}
            </div>
          </div>
          <button type="button" onClick={fillDemoCard} className="label mt-3 border border-ink/25 px-2 py-1 hover:border-ink hover:text-ink">
            املأ بيانات تجريبية
          </button>
          <p className="mt-3 text-xs leading-relaxed text-mute">
            السيرفر بيتحقق من الشكل بس ويحفظ آخر ٤ أرقام، ومش بيحفظ رقم الكارت ولا الـCVV في أي مكان.
          </p>
        </section>
      </div>

      <aside className="h-fit border border-ink bg-card p-5 lg:sticky lg:top-32">
        <h2 className="text-lg font-bold">طلبك</h2>
        <ul className="mt-4 space-y-3">
          {cart.lines.map((line) => (
            <li key={line.itemId} className="flex items-center gap-3">
              <PhotoThumb product={{ name: line.name, photo: line.photo, accent: line.accent }} />
              <span className="flex-1">
                <span className="block text-sm font-medium">{line.name}</span>
                <span className="label">{line.variantLabel} × {line.qty}</span>
              </span>
              <span className="num text-sm">{formatEGP(line.lineTotal)}</span>
            </li>
          ))}
        </ul>

        <dl className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-mute">المجموع الفرعي</dt><dd className="num">{formatEGP(cart.subtotal)}</dd></div>
          {cart.discount > 0 && (
            <div className="flex justify-between text-emerald-700"><dt>خصم {cart.coupon?.code}</dt><dd className="num">− {formatEGP(cart.discount)}</dd></div>
          )}
          <div className="flex justify-between"><dt className="text-mute">التوصيل</dt><dd className="num">{shipping === 0 ? "مجاني" : formatEGP(shipping)}</dd></div>
          <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-bold"><dt>الإجمالي</dt><dd className="num">{formatEGP(total)}</dd></div>
        </dl>

        <button type="submit" className="btn btn-solid mt-5 w-full" disabled={status === "busy"}>
          {status === "busy" ? "بيأكد الطلب…" : "أكّد الطلب"}
        </button>
        <Link href="/cart" className="btn btn-ghost mt-2 w-full">
          رجّع للسلة
        </Link>
      </aside>
    </form>
  );
}
