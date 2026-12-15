"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CouponForm() {
  const router = useRouter();
  const [form, setForm] = useState({ code: "", kind: "percent", value: 10, minSubtotal: 0, maxUses: 0, expiresAt: "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const response = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: form.code.toUpperCase(),
        kind: form.kind,
        value: form.kind === "percent" ? Number(form.value) : Math.round(Number(form.value) * 100),
        minSubtotal: Math.round(Number(form.minSubtotal) * 100),
        maxUses: Number(form.maxUses) || null,
        expiresAt: form.expiresAt || null,
        active: 1,
      }),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setMessage(data.error ?? "تعذّر إنشاء الكود");
      return;
    }
    setMessage("اتضاف ✓");
    setForm({ ...form, code: "", value: 10, minSubtotal: 0, maxUses: 0, expiresAt: "" });
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="border border-ink/15 bg-card p-5">
      <h3 className="text-lg font-bold">كود جديد</h3>
      {message && <p className={`mt-2 text-sm ${message.includes("✓") ? "text-emerald-700" : "text-red-700"}`}>{message}</p>}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="c-code">الكود</label>
          <input id="c-code" className="field font-mono" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value.toUpperCase() })} placeholder="SUMMER25" required />
        </div>
        <div>
          <label className="field-label" htmlFor="c-kind">النوع</label>
          <select id="c-kind" className="field" value={form.kind} onChange={(event) => setForm({ ...form, kind: event.target.value })}>
            <option value="percent">نسبة %</option>
            <option value="fixed">مبلغ ثابت</option>
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="c-value">{form.kind === "percent" ? "النسبة %" : "المبلغ (ج.م)"}</label>
          <input id="c-value" type="number" min={1} className="field" value={form.value} onChange={(event) => setForm({ ...form, value: Number(event.target.value) })} />
        </div>
        <div>
          <label className="field-label" htmlFor="c-min">أقل قيمة للطلب (ج.م)</label>
          <input id="c-min" type="number" min={0} className="field" value={form.minSubtotal} onChange={(event) => setForm({ ...form, minSubtotal: Number(event.target.value) })} />
        </div>
        <div>
          <label className="field-label" htmlFor="c-max">حد الاستخدام (٠ = بلا حد)</label>
          <input id="c-max" type="number" min={0} className="field" value={form.maxUses} onChange={(event) => setForm({ ...form, maxUses: Number(event.target.value) })} />
        </div>
        <div>
          <label className="field-label" htmlFor="c-exp">ينتهي في (اختياري)</label>
          <input id="c-exp" type="date" className="field" value={form.expiresAt} onChange={(event) => setForm({ ...form, expiresAt: event.target.value })} />
        </div>
      </div>
      <button type="submit" className="btn btn-solid mt-4" disabled={busy}>{busy ? "…" : "أضف الكود"}</button>
    </form>
  );
}

export function CouponToggle({ code, active }: { code: string; active: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  return (
    <button
      type="button"
      className="label border border-ink/20 px-2 py-1 hover:border-ink hover:text-ink"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await fetch(`/api/admin/coupons/${code}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ active: active ? 0 : 1 }),
        });
        setBusy(false);
        router.refresh();
      }}
    >
      {active ? "إيقاف" : "تفعيل"}
    </button>
  );
}
