/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import MediaUploader from "./MediaUploader";
import { PUZZLE_SCENES, PUZZLE_SIZES } from "@/lib/puzzle";
import { GRADES } from "@/lib/site";
import { cn } from "@/lib/utils";

type Room = { id: number; code: string; title: string; image: string; grade: string; status: string; startAt: string; pieces: number; players: number; activityId: number | null };
type Img = { id: number; title: string; url: string };

function localInput(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** إعداد غرف البازل — تظهر داخل صفحة «غرف التحدي الجماعي» */
export default function PuzzleManager() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [images, setImages] = useState<Img[]>([]);
  const [f, setF] = useState({ scene: "random", pieces: 20, grade: "", title: "", startAt: "" });
  const [imageTitle, setImageTitle] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    const r = await fetch("/api/admin/puzzle", { cache: "no-store" });
    if (!r.ok) return;
    const j = await r.json();
    setRooms(j.rooms);
    setImages(j.images);
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setF((s) => ({ ...s, startAt: localInput(new Date(Date.now() + 5 * 60000)) }));
    load();
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [load]);

  async function call(url: string, method: string, body?: object) {
    setMsg("");
    const r = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) setMsg(j.error ?? "تعذّر تنفيذ الطلب");
    else if (j.code) setMsg(`✓ تم إنشاء الغرفة — رمز الدخول: ${j.code}`);
    await load();
  }

  const scenes = [
    ...PUZZLE_SCENES.map((s) => ({ key: s.key, title: s.title, url: s.url, id: 0 })),
    ...images.map((i) => ({ key: `u${i.id}`, title: i.title, url: i.url, id: i.id })),
  ];

  return (
    <div className="space-y-6">
      <div className="card space-y-5 p-6">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <button onClick={() => setF({ ...f, scene: "random" })} className={cn("grid min-h-28 place-items-center rounded-2xl border-2 font-extrabold", f.scene === "random" ? "border-royal-600 bg-royal-50" : "border-slate-200")}>
            <span>🎲<br />صورة عشوائية</span>
          </button>
          {scenes.map((s) => (
            <div key={s.key} className={cn("overflow-hidden rounded-2xl border-2", f.scene === s.key ? "border-royal-600 bg-royal-50" : "border-slate-200")}>
              <button onClick={() => setF({ ...f, scene: s.key })} className="block w-full">
                <img src={s.url} alt={s.title} className="aspect-[3/2] w-full object-cover" />
                <div className="p-1.5 text-xs font-bold">{s.title}</div>
              </button>
              {s.id > 0 && (
                <button className="w-full pb-1 text-xs text-rose-600" onClick={() => confirm("إزالة الصورة من القائمة؟") && call(`/api/admin/puzzle/images?id=${s.id}`, "DELETE")}>إزالة</button>
              )}
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-slate-50 p-4">
          <div className="mb-2 text-sm font-bold text-slate-600">إضافة صورة من نشاط حقيقي (يُفضّل أن تكون أفقية)</div>
          <input className="input mb-2 max-w-sm" placeholder="عنوان الصورة، مثل: زراعة حديقة المدرسة" value={imageTitle} onChange={(e) => setImageTitle(e.target.value)} />
          <MediaUploader
            kind="image"
            onUploaded={async (urls) => {
              for (const url of urls) await call("/api/admin/puzzle/images", "POST", { url, title: imageTitle });
              setImageTitle("");
            }}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <label className="label">موعد البدء</label>
            <input type="datetime-local" className="input" value={f.startAt} onChange={(e) => setF({ ...f, startAt: e.target.value })} />
          </div>
          <div>
            <label className="label">عدد القطع</label>
            <select className="input" value={f.pieces} onChange={(e) => setF({ ...f, pieces: Number(e.target.value) })}>
              {Object.entries(PUZZLE_SIZES).map(([n, s]) => <option key={n} value={n}>{s.label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">الصف</label>
            <select className="input" value={f.grade} onChange={(e) => setF({ ...f, grade: e.target.value })}>
              <option value="">كل الصفوف</option>
              {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label className="label">عنوان الغرفة (اختياري)</label>
            <input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
          </div>
        </div>
        <button className="btn-gold px-8 py-3" onClick={() => (f.startAt ? call("/api/admin/puzzle", "POST", { ...f, startAt: new Date(f.startAt).toISOString() }) : setMsg("حدّد موعد البدء"))}>+ إنشاء الغرفة</button>
        {msg && <p className="font-bold text-royal-700">{msg}</p>}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {rooms.map((r) => (
          <div key={r.id} className="card flex gap-4 p-4">
            <img src={r.image} alt="" className="h-20 w-28 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <div className="font-extrabold text-royal-900">{r.title}</div>
              <div className="text-sm text-slate-500">
                رمز <b className="font-mono" dir="ltr">{r.code}</b> • 👥 {r.players} • {r.pieces} قطعة • {r.status === "waiting" ? `تبدأ ${new Date(r.startAt).toLocaleString("ar", { dateStyle: "medium", timeStyle: "short" })}` : r.status === "playing" ? "جارية" : "اكتملت ✓"}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5 text-xs font-bold">
                <Link className="rounded-lg bg-royal-50 px-3 py-1.5 text-royal-700" href={`/games/rooms/${r.code}`} target="_blank">🖥️ عرض</Link>
                {r.activityId && <Link className="rounded-lg bg-gold-100 px-3 py-1.5 text-gold-800" href="/admin/r/activities">🗂️ مراجعة النشاط ونشره</Link>}
                <button className="rounded-lg bg-rose-50 px-3 py-1.5 text-rose-600" onClick={() => confirm("حذف الغرفة؟ (تبقى الشهادات والنشاط)") && call(`/api/admin/puzzle/${r.id}`, "DELETE")}>🗑</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
