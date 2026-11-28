"use client";

import { useState } from "react";
import { GRADES, SHURA_KINDS, SHURA_STATUS } from "@/lib/site";
import { cn, formatDate } from "@/lib/utils";

export default function ShuraForm() {
  const [kind, setKind] = useState("suggestion");
  const [content, setContent] = useState("");
  const [anon, setAnon] = useState(true);
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("");
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const [track, setTrack] = useState("");
  const [trackRes, setTrackRes] = useState<{ status: string; reply: string; kind: string; createdAt: string } | null>(null);
  const [trackErr, setTrackErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const r = await fetch("/api/shura", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, content, isAnonymous: anon, name, grade }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setCode(j.trackingCode);
      setContent("");
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function doTrack(e: React.FormEvent) {
    e.preventDefault();
    setTrackErr("");
    setTrackRes(null);
    const r = await fetch(`/api/shura/track?code=${encodeURIComponent(track.trim())}`);
    const j = await r.json();
    if (!r.ok) setTrackErr(j.error);
    else setTrackRes(j);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-5">
      <div className="card p-6 lg:col-span-3">
        <h3 className="font-display text-2xl font-extrabold text-royal-900">💬 أرسل رسالتك إلى المرشد التربوي</h3>
        <p className="mt-2 rounded-xl bg-royal-50 p-3 text-sm leading-7 text-royal-800">
          🔒 رسالتك سرية ولا يطّلع عليها إلا المرشد التربوي. يمكنك الإرسال دون ذكر اسمك، وستحصل على رمز متابعة لمعرفة الرد.
        </p>
        {code ? (
          <div className="animate-pop mt-6 rounded-2xl bg-emerald-50 p-6 text-center">
            <div className="text-5xl">📨</div>
            <p className="mt-2 font-bold text-emerald-800">وصلت رسالتك بأمان. احتفظ برمز المتابعة:</p>
            <div className="mx-auto mt-3 w-fit rounded-xl bg-white px-6 py-3 font-mono text-3xl font-black tracking-widest text-royal-900 ring-2 ring-emerald-300" dir="ltr">
              {code}
            </div>
            <button className="btn-ghost mt-5" onClick={() => setCode("")}>إرسال رسالة أخرى</button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-5 space-y-4">
            <div>
              <label className="label">نوع الرسالة</label>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(SHURA_KINDS).map(([k, v]) => (
                  <button
                    type="button"
                    key={k}
                    onClick={() => setKind(k)}
                    className={cn("rounded-xl px-3 py-2.5 text-sm font-bold ring-1", kind === k ? "bg-royal-700 text-white ring-royal-700" : "bg-white ring-slate-200")}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">رسالتك <span className="text-rose-600">*</span></label>
              <textarea
                className="input min-h-36"
                placeholder="اكتب مقترحك أو المشكلة التي تواجهها بوضوح واحترام..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={anon} onChange={(e) => setAnon(e.target.checked)} className="h-5 w-5 accent-royal-700" />
              إرسال دون ذكر اسمي
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              {!anon && (
                <div>
                  <label className="label">الاسم</label>
                  <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
              )}
              <div>
                <label className="label">الصف (اختياري)</label>
                <select className="input" value={grade} onChange={(e) => setGrade(e.target.value)}>
                  <option value="">—</option>
                  {GRADES.map((g) => <option key={g}>{g}</option>)}
                </select>
              </div>
            </div>
            {err && <p className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{err}</p>}
            <button className="btn-primary w-full" disabled={busy}>{busy ? "جارٍ الإرسال..." : "إرسال بسرية"}</button>
          </form>
        )}
      </div>

      <div className="space-y-6 lg:col-span-2">
        <form onSubmit={doTrack} className="card p-6">
          <h3 className="font-display text-xl font-extrabold text-royal-900">🔎 متابعة رسالة</h3>
          <div className="mt-4 flex gap-2">
            <input className="input font-mono uppercase" dir="ltr" placeholder="XXXXXXXX" maxLength={8} value={track} onChange={(e) => setTrack(e.target.value)} />
            <button className="btn-primary">تحقق</button>
          </div>
          {trackErr && <p className="mt-3 text-sm text-rose-700">{trackErr}</p>}
          {trackRes && (
            <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between">
                <span>{SHURA_KINDS[trackRes.kind]} • {formatDate(trackRes.createdAt)}</span>
                <span className={cn("chip", SHURA_STATUS[trackRes.status]?.cls)}>{SHURA_STATUS[trackRes.status]?.label}</span>
              </div>
              {trackRes.reply ? (
                <div className="rounded-lg bg-white p-3 ring-1 ring-emerald-200">
                  <div className="mb-1 text-xs font-bold text-emerald-700">رد المرشد التربوي:</div>
                  <p className="whitespace-pre-line leading-7">{trackRes.reply}</p>
                </div>
              ) : (
                <p className="text-slate-500">لم يصل رد بعد، تابع لاحقاً.</p>
              )}
            </div>
          )}
        </form>
        <div className="card bg-gold-50 p-6 ring-gold-200">
          <h3 className="font-display text-lg font-extrabold text-gold-900">🕊️ آداب الحوار البنّاء</h3>
          <ul className="mt-3 space-y-2 text-sm leading-7 text-gold-900">
            <li>• صِف المشكلة لا الأشخاص.</li>
            <li>• اقترح حلاً إن استطعت.</li>
            <li>• الاحترام المتبادل أساس الشورى.</li>
            <li>• في الحالات الطارئة توجّه مباشرة إلى المرشد أو الإدارة.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
