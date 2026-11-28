"use client";

import { useState } from "react";
import VideoEmbed from "@/components/VideoEmbed";

type S = Record<string, string>;

export default function SettingsForm({ initial }: { initial: S }) {
  const [s, setS] = useState<S>(initial);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string) => setS((x) => ({ ...x, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const r = await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(s) });
    const j = await r.json();
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: j.error });
    setS(j);
    setMsg({ ok: true, text: "تم حفظ الإعدادات ✔" });
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-black text-royal-900">⚙️ إعدادات الموقع</h1>
        <p className="mt-1 text-slate-500">النصوص التعريفية في الصفحة الرئيسية، والفيديو الوثائقي، وحالة الاستفتاء.</p>
      </div>

      <div className="card space-y-4 p-6">
        <h2 className="font-display text-xl font-extrabold text-royal-900">🎬 الفيديو الوثائقي</h2>
        <div>
          <label className="label">رابط الفيديو (يوتيوب، جوجل درايف، فيسبوك، أو رابط مباشر)</label>
          <input className="input" dir="ltr" value={s.documentary_url} onChange={(e) => set("documentary_url", e.target.value)} placeholder="https://www.youtube.com/watch?v=..." />
        </div>
        {s.documentary_url && <div className="max-w-xl"><VideoEmbed url={s.documentary_url} /></div>}
      </div>

      <div className="card space-y-4 p-6">
        <h2 className="font-display text-xl font-extrabold text-royal-900">🏠 الصفحة الرئيسية</h2>
        <div>
          <label className="label">العنوان الرئيسي</label>
          <input className="input" value={s.hero_title} onChange={(e) => set("hero_title", e.target.value)} />
        </div>
        <div>
          <label className="label">النص التعريفي أسفل العنوان</label>
          <textarea className="input min-h-20" value={s.hero_subtitle} onChange={(e) => set("hero_subtitle", e.target.value)} />
        </div>
        <div>
          <label className="label">نبذة عن المبادرة</label>
          <textarea className="input min-h-32" value={s.intro_text} onChange={(e) => set("intro_text", e.target.value)} />
        </div>
        <div>
          <label className="label">أهداف المبادرة (هدف في كل سطر)</label>
          <textarea className="input min-h-40" value={s.goals} onChange={(e) => set("goals", e.target.value)} />
        </div>
      </div>

      <div className="card p-6">
        <h2 className="font-display text-xl font-extrabold text-royal-900">🗳️ استفتاء الشراكة</h2>
        <label className="mt-4 flex cursor-pointer items-center gap-3 font-semibold">
          <input type="checkbox" className="h-5 w-5 accent-royal-700" checked={s.survey_open === "true"} onChange={(e) => set("survey_open", e.target.checked ? "true" : "false")} />
          الاستفتاء مفتوح لاستقبال المشاركات
        </label>
      </div>

      {msg && <p className={`rounded-xl p-3 font-semibold ${msg.ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>{msg.text}</p>}
      <button className="btn-primary px-10" disabled={busy}>{busy ? "جارٍ الحفظ..." : "حفظ الإعدادات"}</button>
    </form>
  );
}
