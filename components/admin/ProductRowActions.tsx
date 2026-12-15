"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ProductRowActions({ productId, active }: { productId: number; active: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  async function archive() {
    setBusy(true);
    await fetch(`/api/admin/products/${productId}`, { method: "DELETE" });
    setBusy(false);
    setConfirming(false);
    router.refresh();
  }

  async function toggleActive() {
    setBusy(true);
    await fetch(`/api/admin/products/${productId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: active ? 0 : 1 }),
    });
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <button type="button" onClick={toggleActive} disabled={busy} className="label border border-ink/20 px-2 py-1 hover:border-ink hover:text-ink">
        {active ? "أرشفة" : "إرجاع"}
      </button>
      {confirming ? (
        <>
          <button type="button" onClick={archive} disabled={busy} className="label border border-red-700 bg-red-700 px-2 py-1 text-white">
            تأكيد؟
          </button>
          <button type="button" onClick={() => setConfirming(false)} className="label border border-ink/20 px-2 py-1">
            لأ
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setConfirming(true)} className="label border border-ink/20 px-2 py-1 hover:border-red-700 hover:text-red-700">
          حذف
        </button>
      )}
    </div>
  );
}
