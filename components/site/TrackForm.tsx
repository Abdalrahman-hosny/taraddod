"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function TrackForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [number, setNumber] = useState(params.get("number") ?? "");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const clean = number.trim().toUpperCase();
    if (!clean || !phone.trim()) {
      setError("اكتب رقم الطلب ورقم التليفون");
      return;
    }
    setError("");
    router.push(`/orders/${encodeURIComponent(clean)}?phone=${encodeURIComponent(phone.trim())}`);
  }

  return (
    <form onSubmit={submit} className="space-y-4 border border-ink bg-card p-6">
      <div>
        <label className="field-label" htmlFor="order-number">رقم الطلب</label>
        <input id="order-number" className="field font-mono" value={number} onChange={(event) => setNumber(event.target.value)} placeholder="TD-261215-1234" />
      </div>
      <div>
        <label className="field-label" htmlFor="order-phone">رقم التليفون اللي اتعمل بيه الطلب</label>
        <input id="order-phone" className="field" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="01xxxxxxxxx" inputMode="tel" />
      </div>
      {error && <p className="field-error">{error}</p>}
      <button type="submit" className="btn btn-solid w-full">اعرض الطلب</button>
    </form>
  );
}
