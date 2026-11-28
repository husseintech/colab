"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const r = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      router.replace("/admin");
      router.refresh();
    } catch (e) {
      setErr((e as Error).message || "تعذّر تسجيل الدخول");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 p-6">
      <div>
        <label className="label">اسم المستخدم</label>
        <input className="input" dir="ltr" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
      </div>
      <div>
        <label className="label">كلمة المرور</label>
        <input className="input" dir="ltr" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      {err && <p className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{err}</p>}
      <button className="btn-primary w-full py-3" disabled={busy}>{busy ? "جارٍ التحقق..." : "تسجيل الدخول"}</button>
      <Link href="/" className="block text-center text-sm text-slate-500 hover:text-royal-700">← العودة إلى الموقع</Link>
    </form>
  );
}
