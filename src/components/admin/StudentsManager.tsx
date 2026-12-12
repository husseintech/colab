"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { GRADES } from "@/lib/site";
import { cn } from "@/lib/utils";

type Student = {
  id: number;
  username: string;
  fullName: string;
  grade: string;
  active: boolean;
  points: number;
  games: number;
};

export default function StudentsManager() {
  const [rows, setRows] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [mode, setMode] = useState<"excel" | "single" | "bulk">("excel");
  const [gradeTab, setGradeTab] = useState<string>("all");
  const [file, setFile] = useState<File | null>(null);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [form, setForm] = useState({ username: "", fullName: "", grade: "", password: "" });
  const [bulk, setBulk] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const r = await fetch("/api/admin/students", { cache: "no-store" });
    if (r.ok) setRows(await r.json());
    setLoading(false);
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setImportErrors([]);
    setBusy(true);
    if (mode === "excel") {
      if (!file) { setBusy(false); return setMsg({ ok: false, text: "اختر ملف Excel أولاً" }); }
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch("/api/admin/students/import", { method: "POST", body: fd });
      const j = await r.json();
      setBusy(false);
      if (!r.ok) return setMsg({ ok: false, text: j.error });
      setMsg({ ok: true, text: `تم إنشاء ${j.created} حساب${j.skipped ? ` — تم تجاهل ${j.skipped} لأن الرقم المدرسي مستخدم مسبقاً` : ""}` });
      setImportErrors(j.errors ?? []);
      setFile(null);
      load();
      return;
    }
    const r = await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mode === "bulk" ? { bulk } : form),
    });
    const j = await r.json();
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: j.error });
    setMsg({
      ok: true,
      text: `تم إنشاء ${j.created} حساب${j.skipped ? ` (تم تجاهل ${j.skipped} لأن الرقم المدرسي مستخدم — استخدم 🔑 لتغيير كلمة مروره)` : ""}${mode === "single" && j.created ? ` — بيانات الدخول: الرقم ${form.username} / كلمة المرور ${form.password}` : ""}`,
    });
    setForm({ username: "", fullName: "", grade: "", password: "" });
    setBulk("");
    load();
  }

  async function patch(id: number, body: Record<string, unknown>) {
    const r = await fetch(`/api/admin/students/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) alert((await r.json()).error);
    return r.ok;
  }

  async function resetPassword(s: Student) {
    const p = prompt(`كلمة المرور الجديدة للطالب ${s.fullName}:`);
    if (!p) return;
    if (await patch(s.id, { password: p })) alert("تم تغيير كلمة المرور");
  }

  async function toggle(s: Student) {
    if (await patch(s.id, { active: !s.active })) setRows((rs) => rs.map((x) => (x.id === s.id ? { ...x, active: !s.active } : x)));
  }

  async function remove(s: Student) {
    if (!confirm(`حذف حساب ${s.fullName} مع جميع نقاطه وشاراته؟`)) return;
    const r = await fetch(`/api/admin/students/${s.id}`, { method: "DELETE" });
    if (r.ok) setRows((rs) => rs.filter((x) => x.id !== s.id));
  }

  async function removeAll() {
    if (!rows.length) return;
    if (!confirm(`⚠️ تحذير: سيتم حذف جميع حسابات الطلبة (${rows.length} حساباً) مع كل النقاط والشارات وسجلات الغرف والمختبر.\nلا يمكن التراجع عن هذا الإجراء.\n\nهل تريد المتابعة؟`)) return;
    const t = prompt('للتأكيد النهائي اكتب: حذف الكل');
    if (t?.trim() !== "حذف الكل") return alert("لم يتم الحذف — التأكيد غير مطابق");
    setBusy(true);
    const r = await fetch("/api/admin/students", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirm: "حذف الكل" }),
    });
    const j = await r.json();
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: j.error });
    setRows([]);
    setGradeTab("all");
    setMsg({ ok: true, text: `تم حذف ${j.deleted} حساب` });
  }

  const groups = useMemo(() => {
    const m = new Map<string, number>();
    rows.forEach((r) => m.set(r.grade || "—", (m.get(r.grade || "—") ?? 0) + 1));
    const ordered = [...GRADES, "—"].filter((g) => m.has(g));
    return ordered.map((g) => ({ grade: g, count: m.get(g) ?? 0 }));
  }, [rows]);
  const filtered = useMemo(
    () =>
      rows.filter(
        (r) =>
          (gradeTab === "all" || (r.grade || "—") === gradeTab) &&
          (!q || `${r.fullName} ${r.username} ${r.grade}`.includes(q.trim())),
      ),
    [rows, q, gradeTab],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-black text-royal-900">🎮 حسابات الطلبة ومجموعات الصفوف</h1>
        <p className="mt-1 text-slate-500">أنشئ حسابات الطلبة لمركز الألعاب التعليمية (الرقم المدرسي + كلمة مرور بسيطة).</p>
      </div>

      <form onSubmit={create} className="card space-y-4 p-6">
        <div className="flex gap-2">
          {(["excel", "single", "bulk"] as const).map((m) => (
            <button type="button" key={m} onClick={() => setMode(m)} className={cn("rounded-lg px-4 py-2 text-sm font-bold", mode === m ? "bg-royal-700 text-white" : "bg-slate-100")}>
              {m === "excel" ? "📥 رفع ملف Excel" : m === "single" ? "طالب واحد" : "لصق نصي"}
            </button>
          ))}
        </div>
        {mode === "excel" ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-royal-50 p-4">
              <span className="text-3xl">📄</span>
              <div className="flex-1 text-sm leading-7">
                <b>الخطوة 1:</b> نزّل النموذج وعبّئه (الرقم المدرسي، اسم الطالب، الصف، كلمة المرور). <b>الخطوة 2:</b> ارفع الملف المعبأ دفعة واحدة.
              </div>
              <a className="btn-gold" href="/api/admin/students/template">⬇ تنزيل النموذج</a>
            </div>
            <input
              type="file"
              accept=".xlsx"
              className="input"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            <p className="text-xs text-slate-400">صيغة xlsx فقط، حتى 1000 طالب في الرفعة. كلمة المرور اختيارية (الافتراضي = الرقم المدرسي).</p>
          </div>
        ) : mode === "single" ? (
          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <label className="label">الرقم المدرسي *</label>
              <input className="input" dir="ltr" autoComplete="off" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
            </div>
            <div>
              <label className="label">اسم الطالب *</label>
              <input className="input" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
            </div>
            <div>
              <label className="label">الصف</label>
              <select className="input" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })}>
                <option value="">—</option>
                {GRADES.map((g) => <option key={g}>{g}</option>)}
              </select>
            </div>
            <div>
              <label className="label">كلمة المرور * (4 أحرف على الأقل)</label>
              <input className="input" dir="ltr" type="text" autoComplete="off" data-lpignore="true" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={4} />
            </div>
          </div>
        ) : (
          <div>
            <label className="label">سطر لكل طالب بالصيغة: الرقم المدرسي، الاسم، الصف، كلمة المرور</label>
            <textarea
              className="input min-h-40 font-mono text-sm"
              placeholder={"20261, أحمد محمد العمور, الرابع, 1234\n20262, محمد خليل أبو عرام, الرابع, 5678"}
              value={bulk}
              onChange={(e) => setBulk(e.target.value)}
              required
            />
            <p className="mt-1 text-xs text-slate-400">إذا تُركت كلمة المرور فارغة تُستخدم كلمة مرور مساوية للرقم المدرسي. يمكن اللصق مباشرة من Excel.</p>
          </div>
        )}
        {msg && <p className={cn("rounded-xl p-3 text-sm font-semibold", msg.ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700")}>{msg.text}</p>}
        {importErrors.length > 0 && (
          <ul className="list-disc space-y-1 rounded-xl bg-amber-50 p-3 pr-8 text-sm text-amber-800">
            {importErrors.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        )}
        <button className="btn-primary" disabled={busy}>{busy ? "جارٍ الإنشاء..." : mode === "excel" ? "رفع واستيراد الطلبة" : "إنشاء الحسابات"}</button>
      </form>

      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-extrabold text-royal-900">الطلبة ({rows.length})</h2>
        <div className="flex items-center gap-2">
          <input className="input w-64" placeholder="بحث بالاسم أو الرقم..." value={q} onChange={(e) => setQ(e.target.value)} />
          <button type="button" onClick={removeAll} disabled={busy || !rows.length} className="rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-40">
            🗑 حذف جميع الحسابات
          </button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setGradeTab("all")} className={cn("rounded-full px-4 py-1.5 text-sm font-bold", gradeTab === "all" ? "bg-royal-700 text-white" : "bg-white ring-1 ring-slate-200")}>
          الكل ({rows.length})
        </button>
        {groups.map((g) => (
          <button key={g.grade} onClick={() => setGradeTab(g.grade)} className={cn("rounded-full px-4 py-1.5 text-sm font-bold", gradeTab === g.grade ? "bg-emerald-600 text-white" : "bg-white ring-1 ring-slate-200")}>
            {g.grade === "—" ? "بلا صف" : `الصف ${g.grade}`} ({g.count})
          </button>
        ))}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[700px] text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 text-right">الرقم المدرسي</th>
              <th className="px-4 py-3 text-right">الاسم</th>
              <th className="px-4 py-3 text-right">الصف</th>
              <th className="px-4 py-3 text-right">النقاط</th>
              <th className="px-4 py-3 text-right">مرات اللعب</th>
              <th className="px-4 py-3 text-right">الحالة</th>
              <th className="px-4 py-3 text-right">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr><td colSpan={7} className="p-10 text-center text-slate-400">جارٍ التحميل...</td></tr>
            ) : !filtered.length ? (
              <tr><td colSpan={7} className="p-10 text-center text-slate-400">لا يوجد طلبة.</td></tr>
            ) : (
              filtered.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono" dir="ltr">{s.username}</td>
                  <td className="px-4 py-3 font-semibold"><a className="text-royal-700 hover:underline" href={`/admin/students/${s.id}`} title="صفحة الطالب">{s.fullName}</a></td>
                  <td className="px-4 py-3">{s.grade || "—"}</td>
                  <td className="px-4 py-3 font-bold text-gold-700">{s.points}</td>
                  <td className="px-4 py-3">{s.games}</td>
                  <td className="px-4 py-3">
                    <span className={cn("chip", s.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600")}>{s.active ? "فعّال" : "موقوف"}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <button className="rounded-lg bg-royal-50 px-2.5 py-1 text-xs font-bold text-royal-700" onClick={() => resetPassword(s)}>🔑 كلمة مرور</button>
                      <button className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold" onClick={() => toggle(s)}>{s.active ? "إيقاف" : "تفعيل"}</button>
                      <button className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-600" onClick={() => remove(s)}>🗑</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
