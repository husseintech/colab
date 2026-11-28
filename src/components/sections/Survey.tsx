"use client";

import { useState } from "react";
import BarChart from "@/components/BarChart";
import { DOMAINS, RESPONDENT_TYPES, type DomainKey } from "@/lib/site";
import { cn } from "@/lib/utils";

type Results = {
  options: { id: number; title: string; domain: string; active: boolean; votes: number }[];
  byType: Record<string, number>;
  total: number;
};

export default function Survey({ initial, open }: { initial: Results; open: boolean }) {
  const [results, setResults] = useState(initial);
  const [type, setType] = useState("");
  const [picked, setPicked] = useState<number[]>([]);
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const active = results.options.filter((o) => o.active);
  const toggle = (id: number) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 3 ? p : [...p, id]));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!type) return setMsg({ ok: false, text: "اختر صفتك (معلم، مرشد، طالب، ولي أمر)" });
    if (!picked.length) return setMsg({ ok: false, text: "اختر أولوية واحدة على الأقل" });
    setBusy(true);
    try {
      const r = await fetch("/api/survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ respondentType: type, optionIds: picked, name, notes }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setResults(j);
      setDone(true);
      setMsg({ ok: true, text: "شكراً لمشاركتك! تم تسجيل صوتك وتحديث النتائج فوراً." });
    } catch (err) {
      setMsg({ ok: false, text: (err as Error).message || "تعذّر الإرسال" });
    } finally {
      setBusy(false);
    }
  }

  const sorted = [...results.options].sort((a, b) => b.votes - a.votes);

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form onSubmit={submit} className="card space-y-5 p-6">
        <h3 className="font-display text-2xl font-extrabold text-royal-900">🗳️ شارك برأيك</h3>
        {!open ? (
          <p className="rounded-xl bg-amber-50 p-4 text-amber-800">الاستفتاء مغلق حالياً. يمكنك الاطلاع على النتائج.</p>
        ) : done ? (
          <div className="animate-pop rounded-2xl bg-emerald-50 p-6 text-center text-emerald-800">
            <div className="text-5xl">✅</div>
            <p className="mt-2 font-bold">{msg?.text}</p>
            <button type="button" className="btn-ghost mt-4" onClick={() => { setDone(false); setPicked([]); setType(""); setMsg(null); setName(""); setNotes(""); }}>
              تسجيل مشاركة أخرى
            </button>
          </div>
        ) : (
          <>
            <div>
              <label className="label">أنا مشارك بصفتي:</label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {Object.entries(RESPONDENT_TYPES).map(([k, v]) => (
                  <button
                    type="button"
                    key={k}
                    onClick={() => setType(k)}
                    className={cn("rounded-xl px-3 py-2.5 text-sm font-bold ring-1 transition", type === k ? "bg-royal-700 text-white ring-royal-700" : "bg-white text-slate-700 ring-slate-200 hover:bg-royal-50")}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">اختر حتى 3 أنشطة ذات أولوية ({picked.length.toLocaleString("ar-EG")}/٣):</label>
              <div className="space-y-2">
                {active.map((o) => {
                  const on = picked.includes(o.id);
                  const rank = picked.indexOf(o.id);
                  return (
                    <button
                      type="button"
                      key={o.id}
                      onClick={() => toggle(o.id)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-right ring-1 transition",
                        on ? "bg-emerald-50 ring-emerald-400" : "bg-white ring-slate-200 hover:bg-slate-50",
                      )}
                    >
                      <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold", on ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-400")}>
                        {on ? (rank + 1).toLocaleString("ar-EG") : "+"}
                      </span>
                      <span className="flex-1 font-semibold text-slate-800">{o.title}</span>
                      <span className="text-xs text-slate-500">{DOMAINS[o.domain as DomainKey]?.icon}</span>
                    </button>
                  );
                })}
                {!active.length && <p className="text-sm text-slate-500">لا توجد خيارات مفعلة.</p>}
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">الاسم (اختياري)</label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label className="label">مقترح إضافي (اختياري)</label>
                <input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
            </div>
            {msg && !msg.ok && <p className="rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{msg.text}</p>}
            <button className="btn-primary w-full" disabled={busy}>{busy ? "جارٍ الإرسال..." : "إرسال المشاركة"}</button>
          </>
        )}
      </form>

      <div className="space-y-6">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-extrabold text-royal-900">📊 النتائج الفورية</h3>
            <span className="chip bg-royal-100 text-royal-800">{results.total.toLocaleString("ar-EG")} مشاركاً</span>
          </div>
          <div className="mt-5">
            <BarChart data={sorted.map((o) => ({ label: o.title, value: o.votes }))} color="bg-gradient-to-l from-royal-500 to-royal-700" />
          </div>
        </div>
        <div className="card p-6">
          <h3 className="font-display text-xl font-extrabold text-royal-900">👥 توزيع المشاركين</h3>
          <div className="mt-5">
            <BarChart
              data={Object.entries(RESPONDENT_TYPES).map(([k, v]) => ({ label: v, value: results.byType[k] ?? 0 }))}
              color="bg-gradient-to-l from-emerald-500 to-emerald-700"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
