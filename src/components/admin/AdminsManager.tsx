"use client";

import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type A = { id: number; username: string; fullName: string; createdAt: string };

export default function AdminsManager() {
  const [rows, setRows] = useState<A[]>([]);
  const [me, setMe] = useState(0);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState({ fullName: "", username: "", password: "", currentPassword: "" });
  const [add, setAdd] = useState({ fullName: "", username: "", password: "" });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch("/api/admin/admins", { cache: "no-store" });
    if (r.ok) {
      const j = await r.json();
      setRows(j.rows);
      setMe(j.me);
    }
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function call(url: string, method: string, body?: object) {
    setBusy(true);
    setMsg(null);
    const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json();
    setBusy(false);
    if (!r.ok) {
      setMsg({ ok: false, text: j.error });
      return false;
    }
    return true;
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (await call("/api/admin/admins", "POST", add)) {
      setMsg({ ok: true, text: "تمت إضافة حساب الإدارة" });
      setAdd({ fullName: "", username: "", password: "" });
      load();
    }
  }

  function startEdit(a: A) {
    setEditing(a.id);
    setForm({ fullName: a.fullName, username: a.username, password: "", currentPassword: "" });
    setMsg(null);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (editing === null) return;
    const body: Record<string, string> = { fullName: form.fullName, username: form.username };
    if (form.password) {
      body.password = form.password;
      body.currentPassword = form.currentPassword;
    }
    if (await call(`/api/admin/admins/${editing}`, "PATCH", body)) {
      setMsg({ ok: true, text: "تم حفظ التعديلات" });
      setEditing(null);
      load();
    }
  }

  async function remove(a: A) {
    if (!confirm(`حذف حساب الإدارة «${a.fullName}» (${a.username})؟`)) return;
    if (await call(`/api/admin/admins/${a.id}`, "DELETE")) load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-black text-royal-900">🔐 حسابات الإدارة</h1>
        <p className="mt-1 text-slate-500">غيّر اسم المستخدم وكلمة المرور، وأضف مديرين آخرين. بعد أول تعديل لا يعود الدخول يعتمد على بيانات الإعداد الأولى.</p>
      </div>
      {msg && <p className={cn("rounded-xl p-3 text-sm font-bold", msg.ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700")}>{msg.text}</p>}

      <div className="space-y-3">
        {rows.map((a) => (
          <div key={a.id} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-display text-lg font-extrabold text-royal-900">{a.fullName} {a.id === me && <span className="chip bg-gold-100 text-gold-700">حسابي</span>}</div>
                <div className="font-mono text-sm text-slate-500" dir="ltr">{a.username}</div>
              </div>
              <div className="flex gap-2">
                <button className="btn-ghost" onClick={() => (editing === a.id ? setEditing(null) : startEdit(a))}>✏️ تعديل</button>
                {a.id !== me && <button className="btn-danger" onClick={() => remove(a)}>🗑 حذف</button>}
              </div>
            </div>
            {editing === a.id && (
              <form onSubmit={save} className="mt-4 grid gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
                <div>
                  <label className="label">الاسم</label>
                  <input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
                </div>
                <div>
                  <label className="label">اسم المستخدم</label>
                  <input className="input" dir="ltr" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
                </div>
                <div>
                  <label className="label">كلمة مرور جديدة (اتركها فارغة دون تغيير)</label>
                  <input className="input" dir="ltr" type="password" autoComplete="new-password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                </div>
                {a.id === me && form.password && (
                  <div>
                    <label className="label">كلمة المرور الحالية *</label>
                    <input className="input" dir="ltr" type="password" autoComplete="current-password" value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} required />
                  </div>
                )}
                <div className="md:col-span-2"><button className="btn-primary" disabled={busy}>حفظ التعديلات</button></div>
              </form>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={create} className="card grid gap-4 p-6 md:grid-cols-3">
        <h2 className="font-display text-xl font-extrabold text-royal-900 md:col-span-3">+ إضافة مدير جديد</h2>
        <div><label className="label">الاسم</label><input className="input" value={add.fullName} onChange={(e) => setAdd({ ...add, fullName: e.target.value })} required /></div>
        <div><label className="label">اسم المستخدم</label><input className="input" dir="ltr" value={add.username} onChange={(e) => setAdd({ ...add, username: e.target.value })} required /></div>
        <div><label className="label">كلمة المرور (8 أحرف على الأقل)</label><input className="input" dir="ltr" type="password" autoComplete="new-password" minLength={8} value={add.password} onChange={(e) => setAdd({ ...add, password: e.target.value })} required /></div>
        <div className="md:col-span-3"><button className="btn-primary" disabled={busy}>إضافة</button></div>
      </form>
    </div>
  );
}
