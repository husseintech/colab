"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { STUDENT_EVENT } from "@/components/SiteHeader";

export default function StudentLoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const r = await fetch("/api/student/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const j = await r.json();
    setBusy(false);
    if (!r.ok) return setErr(j.error);
    window.dispatchEvent(new Event(STUDENT_EVENT));
    router.replace(next);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4 p-6">
      <div>
        <label className="label">الرقم المدرسي / اسم المستخدم</label>
        <input className="input text-center text-lg" dir="ltr" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required />
      </div>
      <div>
        <label className="label">كلمة المرور</label>
        <input className="input text-center text-lg" dir="ltr" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="h-4 w-4 accent-royal-700" /> إظهار كلمة المرور
      </label>
      {err && <p className="rounded-xl bg-rose-50 p-3 text-center text-sm font-semibold text-rose-700">{err}</p>}
      <button className="btn-emerald w-full py-3 text-lg" disabled={busy}>{busy ? "جارٍ الدخول..." : "دخول ▶"}</button>
      <p className="text-center text-xs text-slate-500">نسيت كلمة المرور؟ راجع معلمك أو إدارة المدرسة.</p>
    </form>
  );
}
