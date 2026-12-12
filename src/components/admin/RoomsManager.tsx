"use client";

import { useCallback, useEffect, useState } from "react";
import PuzzleManager from "./PuzzleManager";
import { GRADES } from "@/lib/site";
import { ROOM_KINDS, ROOM_SUBJECTS } from "@/lib/rooms";
import { cn } from "@/lib/utils";

type Room = { id: number; code: string; title: string; kind: keyof typeof ROOM_KINDS; subject: string; grade: string; secondsPerQ: number; startAt: string; cancelled: boolean; count: number; players: number };

function localInput(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export default function RoomsManager() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [f, setF] = useState({ title: "", kind: "race", subject: "mixed", grade: "", count: 10, secondsPerQ: 20, startAt: "" });
  const [docVideo, setDocVideo] = useState(false);
  const [created, setCreated] = useState<{ code: string; doc: boolean } | null>(null);

  const load = useCallback(async () => {
    const r = await fetch("/api/admin/rooms", { cache: "no-store" });
    if (r.ok) setRooms(await r.json());
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setF((s) => ({ ...s, startAt: localInput(new Date(Date.now() + 5 * 60000)) }));
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, [load]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const r = await fetch("/api/admin/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...f, startAt: new Date(f.startAt).toISOString() }),
    });
    const j = await r.json();
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: j.error });
    setMsg({ ok: true, text: `تم إنشاء الغرفة — رمز الدخول: ${j.code}` });
    setCreated({ code: j.code, doc: docVideo });
    load();
  }

  async function act(id: number, method: "PATCH" | "DELETE", body?: object) {
    if (method === "DELETE" && !confirm("حذف الغرفة ونتائجها نهائياً؟")) return;
    await fetch(`/api/admin/rooms/${id}`, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    load();
  }

  const now = Date.now();
  const status = (r: Room) => {
    const s = new Date(r.startAt).getTime();
    const end = s + r.count * (r.secondsPerQ * 1000 + 4000);
    if (r.cancelled) return { t: "ملغاة", c: "bg-slate-200 text-slate-600" };
    if (now < s) return { t: "مجدولة", c: "bg-amber-100 text-amber-800" };
    if (now < end) return { t: "جارية", c: "bg-rose-100 text-rose-700" };
    return { t: "انتهت", c: "bg-slate-100 text-slate-500" };
  };
  const set = (k: string, v: string | number) => setF((s) => ({ ...s, [k]: v }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-black text-royal-900">🏁 غرف التحدي الجماعي</h1>
        <p className="mt-1 text-slate-500">أنشئ غرفة بموعد محدد؛ يدخل الطلبة برمز الغرفة (أو من قائمة الغرف) فتبدأ اللعبة تلقائياً في الموعد ويتصدّر الأسرع والأدق.</p>
      </div>

      <div className="grid gap-3 md:grid-cols-4">
          {(Object.keys(ROOM_KINDS) as (keyof typeof ROOM_KINDS)[]).map((k) => (
            <button type="button" key={k} onClick={() => set("kind", k)} className={cn("rounded-2xl border-2 bg-white p-4 text-right transition", f.kind === k ? "border-royal-600 bg-royal-50" : "border-slate-200 hover:border-slate-300")}>
              <div className="text-3xl">{ROOM_KINDS[k].icon}</div>
              <div className="mt-1 font-extrabold text-royal-900">{ROOM_KINDS[k].label}</div>
              <div className="mt-1 text-xs leading-5 text-slate-500">{ROOM_KINDS[k].desc}</div>
            </button>
          ))}
      </div>

      {f.kind === "puzzle" ? <PuzzleManager /> : (
      <>
      <form onSubmit={create} className="card space-y-5 p-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-3">
            <label className="label">عنوان الغرفة (اختياري)</label>
            <input className="input" value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="مثال: تحدي الصف الرابع الأسبوعي" />
          </div>
          <div>
            <label className="label">المادة</label>
            <select className="input" value={f.subject} onChange={(e) => set("subject", e.target.value)}>
              {Object.entries(ROOM_SUBJECTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div>
            <label className="label">الصف المسموح</label>
            <select className="input" value={f.grade} onChange={(e) => set("grade", e.target.value)}>
              <option value="">كل الصفوف</option>
              {GRADES.map((g) => <option key={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="label">موعد البدء (الساعة المحددة)</label>
            <input type="datetime-local" className="input" value={f.startAt} onChange={(e) => set("startAt", e.target.value)} required />
          </div>
          <div>
            <label className="label">عدد الأسئلة (3–30)</label>
            <input type="number" min={3} max={30} className="input" value={f.count} onChange={(e) => set("count", Number(e.target.value))} />
          </div>
          <div>
            <label className="label">زمن كل سؤال بالثواني (8–90)</label>
            <input type="number" min={8} max={90} className="input" value={f.secondsPerQ} onChange={(e) => set("secondsPerQ", Number(e.target.value))} />
          </div>
        </div>
        <label className="flex items-start gap-3 rounded-2xl bg-sky-50 p-4 text-sm leading-7 text-sky-900">
          <input type="checkbox" className="mt-1.5" checked={docVideo} onChange={(e) => setDocVideo(e.target.checked)} />
          <span>
            <b>🎬 توثيق هذا النشاط بالفيديو من الموقع</b>
            <br />
            بعد إنشاء الغرفة تفتح «شاشة العرض والتوثيق» (مناسبة للسبورة الذكية)؛ يُسجَّل اللعب بالفيديو ويُرفع تلقائياً ويُنشأ نشاط كامل في «الأنشطة الموثقة» (عنوان، وصف، مؤشرات، عدد المشاركين، التاريخ).
          </span>
        </label>
        {msg && <p className={cn("rounded-xl p-3 text-sm font-bold", msg.ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700")}>{msg.text}</p>}
        {created && (
          <a className="btn-emerald inline-flex" target="_blank" href={`/admin/screen/${created.code}${created.doc ? "?doc=1" : ""}`}>
            🖥️ {created.doc ? "فتح شاشة العرض والتوثيق" : "فتح شاشة العرض"}
          </a>
        )}
        <div><button className="btn-primary" disabled={busy}>{busy ? "جارٍ الإنشاء..." : "+ إنشاء الغرفة"}</button></div>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              {["الرمز", "العنوان", "النوع", "المادة / الصف", "الموعد", "الأسئلة", "الداخلون", "الحالة", ""].map((h) => <th key={h} className="px-4 py-3 text-right">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {!rooms.length && <tr><td colSpan={9} className="p-10 text-center text-slate-400">لا توجد غرف بعد.</td></tr>}
            {rooms.map((r) => {
              const s = status(r);
              return (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-lg font-black text-royal-800" dir="ltr">{r.code}</td>
                  <td className="px-4 py-3 font-semibold">{r.title}</td>
                  <td className="px-4 py-3">{ROOM_KINDS[r.kind]?.icon} {ROOM_KINDS[r.kind]?.label}</td>
                  <td className="px-4 py-3">{ROOM_SUBJECTS[r.subject as keyof typeof ROOM_SUBJECTS]} / {r.grade || "الكل"}</td>
                  <td className="px-4 py-3">{new Date(r.startAt).toLocaleString("ar", { dateStyle: "medium", timeStyle: "short" })}</td>
                  <td className="px-4 py-3">{r.count} × {r.secondsPerQ}ث</td>
                  <td className="px-4 py-3 font-bold">{r.players}</td>
                  <td className="px-4 py-3"><span className={cn("chip", s.c)}>{s.t}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <a className="rounded-lg bg-royal-50 px-2.5 py-1 text-xs font-bold text-royal-700" href={`/games/rooms/${r.code}`} target="_blank">فتح</a>
                      <a className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700" href={`/admin/screen/${r.code}?doc=1`} target="_blank">🎬 عرض وتوثيق</a>
                      <button className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold" onClick={() => act(r.id, "PATCH", { cancelled: !r.cancelled })}>{r.cancelled ? "تفعيل" : "إلغاء"}</button>
                      <button className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-600" onClick={() => act(r.id, "DELETE")}>🗑</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      </>
      )}
    </div>
  );
}
