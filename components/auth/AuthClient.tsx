"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function AuthClient({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "/account";
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [topError, setTopError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setTopError("");
    const response = await fetch(`/api/auth/${mode === "login" ? "login" : "register"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mode === "login" ? { email: form.email, password: form.password } : form),
    });
    const data = (await response.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> };
    setBusy(false);
    if (!response.ok) {
      setErrors(data.fields ?? {});
      setTopError(data.error ?? "حصلت مشكلة، جرّب تاني");
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4 border border-ink bg-card p-6" noValidate>
      {topError && <p role="alert" className="border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">{topError}</p>}

      {mode === "register" && (
        <div>
          <label className="field-label" htmlFor="name">الاسم</label>
          <input id="name" className="field" value={form.name} onChange={(event) => update("name", event.target.value)} aria-invalid={Boolean(errors.name)} autoComplete="name" />
          {errors.name && <p className="field-error">{errors.name}</p>}
        </div>
      )}

      <div>
        <label className="field-label" htmlFor="email">البريد الإلكتروني</label>
        <input id="email" type="email" className="field" value={form.email} onChange={(event) => update("email", event.target.value)} aria-invalid={Boolean(errors.email)} autoComplete="email" />
        {errors.email && <p className="field-error">{errors.email}</p>}
      </div>

      {mode === "register" && (
        <div>
          <label className="field-label" htmlFor="phone">رقم التليفون</label>
          <input id="phone" className="field" value={form.phone} onChange={(event) => update("phone", event.target.value)} placeholder="01xxxxxxxxx" inputMode="tel" aria-invalid={Boolean(errors.phone)} />
          {errors.phone && <p className="field-error">{errors.phone}</p>}
        </div>
      )}

      <div>
        <label className="field-label" htmlFor="password">كلمة المرور</label>
        <input id="password" type="password" className="field" value={form.password} onChange={(event) => update("password", event.target.value)} aria-invalid={Boolean(errors.password)} autoComplete={mode === "login" ? "current-password" : "new-password"} />
        {errors.password && <p className="field-error">{errors.password}</p>}
      </div>

      <button type="submit" className="btn btn-solid w-full" disabled={busy}>
        {busy ? "…" : mode === "login" ? "تسجيل الدخول" : "إنشاء الحساب"}
      </button>

      <p className="text-center text-sm text-mute">
        {mode === "login" ? (
          <>
            مفيش حساب؟{" "}
            <Link href={`/account/register?next=${encodeURIComponent(next)}`} className="font-semibold text-ink underline">
              اعمل حساب
            </Link>
          </>
        ) : (
          <>
            عندك حساب؟{" "}
            <Link href={`/account/login?next=${encodeURIComponent(next)}`} className="font-semibold text-ink underline">
              سجّل الدخول
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
