"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ALLOWED_TRANSITIONS, STATUS_LABELS, type OrderStatus } from "@/lib/types";

export function OrderActions({ orderId, status }: { orderId: number; status: OrderStatus }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const next = ALLOWED_TRANSITIONS[status] ?? [];

  async function change(to: OrderStatus) {
    setBusy(to);
    setError("");
    const response = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: to, note }),
    });
    setBusy(null);
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "تعذّر التحديث");
      return;
    }
    setNote("");
    router.refresh();
  }

  if (next.length === 0) {
    return <p className="text-sm text-mute">الطلب في حالة نهائية، مفيش تغيير متاح.</p>;
  }

  return (
    <div className="space-y-3">
      <div>
        <label className="field-label" htmlFor="status-note">ملاحظة على التغيير (اختياري)</label>
        <input id="status-note" className="field" value={note} onChange={(event) => setNote(event.target.value)} placeholder="مثال: خرج مع مندوب أرامكس" />
      </div>
      <div className="flex flex-wrap gap-2">
        {next.map((to) => (
          <button
            key={to}
            type="button"
            onClick={() => change(to)}
            disabled={busy !== null}
            className={`btn ${to === "cancelled" ? "btn-ghost" : "btn-solid"}`}
          >
            {busy === to ? "…" : `حوّل إلى: ${STATUS_LABELS[to]}`}
          </button>
        ))}
      </div>
      {status === "confirmed" && <p className="label">الإلغاء بيرجّع الكميات للمخزون تلقائيًا.</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
