"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@taraddod.store");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = (await response.json().catch(() => ({}))) as { user?: { role: string }; error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(data.error ?? "تعذّر الدخول");
      return;
    }
    if (data.user?.role !== "admin") {
      setError("الحساب ده مش حساب إدارة");
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4 border border-ink bg-card p-6">
      {error && <p role="alert" className="border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
      <div>
        <label className="field-label" htmlFor="admin-email">البريد</label>
        <input id="admin-email" className="field" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" />
      </div>
      <div>
        <label className="field-label" htmlFor="admin-password">كلمة المرور</label>
        <input id="admin-password" type="password" className="field" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
      </div>
      <button type="submit" className="btn btn-solid w-full" disabled={busy}>
        {busy ? "…" : "دخول لوحة الإدارة"}
      </button>
      <p className="text-xs leading-relaxed text-mute">
        حساب العرض: <span className="font-mono">admin@taraddod.store</span> / <span className="font-mono">Admin#1234</span>
      </p>
    </form>
  );
}
