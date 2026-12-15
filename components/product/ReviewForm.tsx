"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ReviewForm({ productId, signedIn, existing }: { productId: number; signedIn: boolean; existing?: boolean }) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  if (!signedIn) {
    return (
      <div className="border border-dashed border-ink/30 p-5">
        <p className="text-sm">عايز تكتب رأيك؟ سجّل الدخول الأول.</p>
        <button type="button" className="btn mt-3" onClick={() => router.push(`/account/login?next=/product`)}>
          تسجيل الدخول
        </button>
      </div>
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("busy");
    setError("");
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, rating, body }),
    });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      setError(data.error ?? "حصلت مشكلة، جرّب تاني");
      setStatus("idle");
      return;
    }
    setStatus("done");
    setBody("");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-3 border border-ink/15 bg-card p-5">
      <div>
        <p className="field-label">تقييمك</p>
        <div className="flex gap-1" role="radiogroup" aria-label="عدد النجوم">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={rating === star}
              aria-label={`${star} من ٥`}
              onClick={() => setRating(star)}
              className={`h-9 w-9 border text-lg leading-none ${rating >= star ? "border-ink bg-lime" : "border-ink/25"}`}
            >
              ★
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="field-label" htmlFor="review-body">رأيك</label>
        <textarea
          id="review-body"
          className="field min-h-24"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="استخدمت المنتج إزاي؟ إيه اللي عجبك وإيه اللي لأ؟"
          maxLength={400}
          required
        />
      </div>
      {error && <p className="field-error">{error}</p>}
      <div className="flex items-center gap-3">
        <button type="submit" className="btn btn-solid" disabled={status === "busy"}>
          {status === "busy" ? "بيبعت…" : existing ? "حدّث تقييمك" : "انشر التقييم"}
        </button>
        {status === "done" && <span className="label !text-ink">شكرًا، اتسجل ✓</span>}
      </div>
    </form>
  );
}
