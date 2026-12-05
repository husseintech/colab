"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type G = { code: string; name: string; members: number };

export default function LabLobby() {
  const router = useRouter();
  const [groups, setGroups] = useState<G[] | null>(null);
  const [login, setLogin] = useState(false);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/lab", { cache: "no-store" }).then(async (r) => {
      if (r.status === 401) return setLogin(true);
      const j = await r.json();
      if (!r.ok) return setErr(j.error);
      setGroups(j.groups);
    }).catch(() => setErr("تعذر الاتصال"));
  }, []);

  async function post(body: Record<string, string>) {
    setBusy(true);
    setErr("");
    try {
      const r = await fetch("/api/lab", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json();
      if (r.ok) return router.push(`/games/lab/${j.code}`);
      setErr(j.error);
    } catch {
      setErr("تعذر الاتصال");
    }
    setBusy(false);
  }

  if (login)
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <div className="text-5xl">🔐</div>
        <p className="mt-3 font-bold">ادخل بحسابك (الرقم المدرسي) لتدخل المختبر</p>
        <Link href="/games/login" className="btn-primary mt-4">تسجيل الدخول</Link>
      </div>
    );

  return (
    <div className="space-y-6">
      {err && <p className="rounded-xl bg-rose-50 p-3 font-bold text-rose-700">{err}</p>}
      <div className="grid gap-5 md:grid-cols-2">
        <form className="card p-6" onSubmit={(e) => { e.preventDefault(); post({ name }); }}>
          <h2 className="font-display text-xl font-extrabold text-royal-900">➕ أنشئ غرفة لمجموعتك</h2>
          <label className="label mt-3" htmlFor="gname">اسم المجموعة</label>
          <input id="gname" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="مثال: مهندسو المنصور" required />
          <button className="btn-primary mt-4 w-full" disabled={busy}>إنشاء الغرفة</button>
        </form>
        <form className="card p-6" onSubmit={(e) => { e.preventDefault(); post({ code }); }}>
          <h2 className="font-display text-xl font-extrabold text-royal-900">🔑 انضم برمز الغرفة</h2>
          <label className="label mt-3" htmlFor="gcode">الرمز الذي أرسله لك زميلك</label>
          <input id="gcode" dir="ltr" className="input text-center text-xl font-black uppercase tracking-widest" value={code} onChange={(e) => setCode(e.target.value)} maxLength={8} required />
          <button className="btn-emerald mt-4 w-full" disabled={busy}>انضمام</button>
        </form>
      </div>
      <div className="card p-6">
        <h2 className="font-display text-xl font-extrabold text-royal-900">🧑‍🔬 غرفي</h2>
        {groups === null ? <p className="mt-3 text-slate-400">جارٍ التحميل...</p> : groups.length === 0 ? <p className="mt-3 text-slate-500">لا توجد غرف بعد.</p> : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {groups.map((g) => (
              <Link key={g.code} href={`/games/lab/${g.code}`} className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-200 hover:bg-royal-50">
                <div className="font-black text-royal-900">{g.name}</div>
                <div className="text-sm text-slate-500">الرمز <b dir="ltr">{g.code}</b> • {g.members} أعضاء</div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
