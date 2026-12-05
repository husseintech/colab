"use client";

import Link from "next/link";
import { useState } from "react";
import { ACTIVITY_MAP, ALL_ACTIVITIES } from "@/lib/lab/activities";
import { cn } from "@/lib/utils";
import { progress, shortName, useLab } from "./shared";
import Guard from "./Guard";
import Sim, { HOWTO } from "./Sims";
import BikeBench from "./BikeBench";

export default function LabActivity({ code, id }: { code: string; id: string }) {
  const a = ACTIVITY_MAP.get(id)!;
  const { state, error, send } = useLab(code);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  if (!state) return <Guard error={error} />;

  if (state.hidden.includes(a.id))
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <p className="font-bold text-royal-900">هذا النشاط غير متاح حالياً.</p>
        <Link href={`/games/lab/${code}`} className="btn-primary mt-4">→ أنشطة المختبر</Link>
      </div>
    );

  const p = progress(a, state.entries);
  const entry = (key: string) => state.entries.find((e) => e.activity === a.id && e.key === key);
  const nameOf = (sid: number) => shortName(state.members.find((m) => m.id === sid)?.name ?? "زميل");
  const myIdx = state.members.findIndex((m) => m.id === state.me);
  const turn = (i: number) => state.members[i % state.members.length];
  const sequential = a.kind !== "sort";
  const current = a.tasks.findIndex((_, i) => !entry(`t:${i}`));
  const built = current === -1;
  const myReport = entry(`r:${state.me}`)?.value ?? "";
  const next = ALL_ACTIVITIES.slice(ALL_ACTIVITIES.indexOf(a) + 1).find((x) => !state.hidden.includes(x.id));

  async function answer(index: number, choice: number) {
    if (busy) return;
    setBusy(true);
    const r = await send({ activity: a.id, type: "task", index, choice });
    setMsg(!r.ok ? r.error! : r.correct ? "🌟 أحسنت! أضفت قطعة لعمل المجموعة" : "🤔 ليست هذه. تشاوروا وانظروا صفحة الكتاب ثم حاولوا مجدداً");
    setBusy(false);
  }
  async function setSim(key: string, value: number) {
    const r = await send({ activity: a.id, type: "sim", key, value });
    if (!r.ok) setMsg(r.error!);
  }
  async function saveReport() {
    const r = await send({ activity: a.id, type: "report", text: draft ?? myReport });
    setMsg(r.ok ? "✅ حُفظت ملاحظتك" : r.error!);
    if (r.ok) setDraft(null);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={`/games/lab/${code}`} className="btn-ghost">→ أنشطة المختبر</Link>
        <div className="font-bold text-royal-800">{state.group.name} • {p.done}/{p.total} {"⭐".repeat(p.stars)}</div>
      </div>
      <div className="card p-5">
        <h2 className="font-display text-2xl font-black text-royal-900">{a.icon} نشاط {a.num}: {a.title}</h2>
        <p className="mt-2 leading-7 text-slate-700">{a.goal}</p>
        {a.home && <p className="mt-2 rounded-xl bg-amber-50 p-3 text-sm font-bold text-amber-800">⚠️ {a.home}</p>}
      </div>

      <div className="card p-4">
        <h3 className="font-display font-extrabold text-royal-900">❓ كيف أقوم بالنشاط؟</h3>
        <ol className="mt-2 space-y-1.5 text-sm leading-7 text-slate-700">
          <li className={cn(built && "text-emerald-700")}>{built ? "✅" : "1️⃣"} {a.kind === "build" ? "ركّبوا الأدوات: اقرؤوا الخطوة الصفراء ثم اضغطوا القطعة المناسبة." : a.kind === "order" ? "رتّبوا الخطوات: اضغطوا البطاقة التي تأتي الآن، ثم التي بعدها." : "أجيبوا: اضغطوا الجواب الصحيح تحت كل بطاقة."} ({p.done} من {p.total})</li>
          {a.sim && <li>2️⃣ {built ? <b>جرّبوا الآن: {HOWTO[a.sim]}</b> : "بعد إكمال الخطوة الأولى تُفتح التجربة الإلكترونية."}</li>}
          <li className={cn(!!myReport && "text-emerald-700")}>{myReport ? "✅" : a.sim ? "3️⃣" : "2️⃣"} اكتب ما لاحظته في «ملاحظة تجربة» ثم اضغط «حفظ ملاحظتي».</li>
        </ol>
      </div>

      {a.sim === "bike" && (
        <div className="card p-4">
          <h3 className="mb-2 font-display font-extrabold text-royal-900">🚲 طاولة التركيب والتجربة</h3>
          <BikeBench done={p.done} turns={Number(entry("x:speed")?.value ?? 0)} onTurn={(v) => setSim("x:speed", v)} />
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card h-fit p-4">
          <h3 className="font-display font-extrabold text-royal-900">📘 النشاط في الكتاب</h3>
          <p className="text-xs text-slate-500">اضغطوا الصورة لتكبيرها</p>
          <div className="mt-3 flex snap-x gap-3 overflow-x-auto">
            {a.pages.map((n) => (
              <button key={n} onClick={() => setZoom(n)} className={cn("shrink-0 snap-start", a.pages.length > 1 ? "w-[85%]" : "w-full")}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/lab/book/p${n}.webp`} alt={`صفحة الكتاب ${n - 4}`} className="w-full rounded-xl ring-1 ring-slate-200" loading="lazy" />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div className="card p-4">
            <h3 className="font-display font-extrabold text-royal-900">{a.kind === "build" ? "🧰 الأدوات والتركيب" : a.kind === "order" ? "🔢 رتّبوا الخطوات" : "🗂️ صنّفوا وأجيبوا"}</h3>
            <p aria-live="polite" className="mt-1 min-h-6 text-sm font-bold text-royal-700">{msg}</p>

            {sequential ? (
              <>
                <ol className="mt-2 space-y-2">
                  {a.tasks.map((t, i) => {
                    const e = entry(`t:${i}`);
                    if (!e && i !== current) return <li key={i} className="rounded-xl border border-dashed border-slate-300 p-3 text-sm text-slate-400">{i + 1}. 🔒</li>;
                    return (
                      <li key={i} className={cn("rounded-xl p-3", e ? "bg-emerald-50" : "bg-gold-50 ring-2 ring-gold-300")}>
                        <div className="text-sm font-bold text-slate-700">{i + 1}. {t.prompt}</div>
                        {e ? <div className="font-black text-emerald-800">✓ {t.options[t.answer]} <span className="text-xs font-bold text-slate-500">— {nameOf(e.by)}</span></div>
                          : <div className="text-xs font-bold text-gold-700">الدور على: {turn(i).id === state.me ? "أنت 👈" : `${shortName(turn(i).name)} (إن لم يكن متصلاً يمكنك أن تنوب عنه)`}</div>}
                      </li>
                    );
                  })}
                </ol>
                {!built && (
                  <div className="mt-4 grid gap-2 sm:grid-cols-2">
                    {a.tasks[current].options.map((o, k) => {
                      const used = a.tasks.some((t, i) => t.answer === k && entry(`t:${i}`));
                      return used ? null : <button key={k} disabled={busy} onClick={() => answer(current, k)} className="rounded-xl bg-white p-3 text-right font-bold text-royal-900 shadow ring-1 ring-slate-200 hover:bg-royal-50 disabled:opacity-50">{o}</button>;
                    })}
                  </div>
                )}
              </>
            ) : (
              <div className="mt-2 space-y-3">
                {a.tasks.map((t, i) => {
                  const e = entry(`t:${i}`);
                  return (
                    <div key={i} className={cn("rounded-xl p-3", e ? "bg-emerald-50" : i % state.members.length === myIdx ? "bg-gold-50 ring-2 ring-gold-300" : "bg-slate-50")}>
                      <div className="font-bold text-royal-900">{t.prompt}</div>
                      {e ? <div className="font-black text-emerald-800">✓ {t.options[t.answer]} <span className="text-xs text-slate-500">— {nameOf(e.by)}</span></div> : (
                        <>
                          <div className="text-xs text-slate-500">{i % state.members.length === myIdx ? "دورك 👈" : `دور ${shortName(turn(i).name)}`}</div>
                          <div className="mt-2 flex flex-wrap gap-2">{t.options.map((o, k) => <button key={k} disabled={busy} onClick={() => answer(i, k)} className="btn-ghost text-sm">{o}</button>)}</div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {a.sim && a.sim !== "bike" && (
            <div className="card p-4">
              <h3 className="mb-1 font-display font-extrabold text-royal-900">🧪 التجربة الإلكترونية</h3>
              <p className="mb-3 text-sm font-bold text-slate-600">{HOWTO[a.sim]}</p>
              {built ? <Sim sim={a.sim} get={(k, d = 0) => { const e = entry(k); return e ? Number(e.value) : d; }} set={setSim} />
                : <p className="text-sm text-slate-500">🔒 أكملوا العمل أعلاه معاً لتشغيل التجربة.</p>}
            </div>
          )}

          <div className="card p-4">
            <h3 className="font-display font-extrabold text-royal-900">📝 ملاحظة تجربة</h3>
            <p className="mt-1 text-sm leading-7 text-slate-700">{a.question}</p>
            <textarea aria-label="ملاحظتي" className="input mt-2 min-h-24" maxLength={1000} value={draft ?? myReport} onChange={(e) => setDraft(e.target.value)} placeholder="بعد تنفيذ الخطوات لاحظت أن..." />
            <button className="btn-emerald mt-2" onClick={saveReport}>حفظ ملاحظتي</button>
            <ul className="mt-3 space-y-2">
              {p.reports.map((r) => <li key={r.key} className="rounded-xl bg-slate-50 p-3 text-sm"><b>{nameOf(r.by)}:</b> <span className="whitespace-pre-wrap">{r.value}</span></li>)}
            </ul>
          </div>

          {p.complete && (
            <div className="card bg-emerald-50 p-4 text-center">
              <p className="font-black text-emerald-900">🎉 أنجزت مجموعتكم النشاط {"⭐".repeat(p.stars)}{p.stars < 3 && " — النجمة الثالثة عند مشاركة عضوين فأكثر"}</p>
              {next && <Link href={`/games/lab/${code}/${next.id}`} className="btn-primary mt-3">النشاط التالي ←</Link>}
            </div>
          )}
        </div>
      </div>

      {zoom !== null && (
        <div role="dialog" className="fixed inset-0 z-50 overflow-auto bg-black/85 p-3" onClick={() => setZoom(null)}>
          <button className="btn-gold fixed left-3 top-3">✕ إغلاق</button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/lab/book/p${zoom}.webp`} alt="صفحة الكتاب مكبرة" className="mx-auto w-full max-w-4xl rounded-lg" />
        </div>
      )}
    </div>
  );
}
