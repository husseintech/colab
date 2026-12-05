"use client";

import Link from "next/link";
import { ALL_ACTIVITIES, UNITS } from "@/lib/lab/activities";
import { progress, shortName, useLab } from "./shared";
import Guard from "./Guard";

export default function LabRoom({ code }: { code: string }) {
  const { state, error } = useLab(code);
  if (!state) return <Guard error={error} />;
  const visible = (id: string) => !state.hidden.includes(id);
  const activities = ALL_ACTIVITIES.filter((a) => visible(a.id));
  const units = UNITS.map((u) => ({ ...u, lessons: u.lessons.map((l) => ({ ...l, activities: l.activities.filter((a) => visible(a.id)) })).filter((l) => l.activities.length) })).filter((u) => u.lessons.length);
  const all = activities.map((a) => progress(a, state.entries));
  const complete = all.filter((p) => p.complete).length;
  const stars = all.reduce((s, p) => s + p.stars, 0);
  return (
    <div className="space-y-8">
      <div className="card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-black text-royal-900">🧑‍🔬 {state.group.name}</h2>
            <p className="text-sm text-slate-600">أرسلوا الرمز لزملائكم: <b dir="ltr" className="rounded-lg bg-gold-100 px-3 py-1 text-lg tracking-widest">{state.group.code}</b></p>
          </div>
          <div className="text-left font-black text-royal-800">أنجزتم {complete} من {activities.length} • ⭐ {stars}</div>
        </div>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${(complete / Math.max(1, activities.length)) * 100}%` }} /></div>
        <div className="mt-4 flex flex-wrap gap-2">
          {state.members.map((m) => <span key={m.id} className="chip bg-royal-50 text-royal-800">{shortName(m.name)}{m.id === state.me ? " (أنا)" : ""}</span>)}
        </div>
      </div>
      {units.map((u) => (
        <section key={u.title}>
          <h2 className={`rounded-2xl bg-gradient-to-l ${u.tone} p-4 font-display text-xl font-black text-white`}>{u.icon} {u.title}</h2>
          {u.lessons.map((l) => (
            <div key={l.title} className="mt-5">
              <h3 className="font-display text-lg font-extrabold text-royal-900">{l.title}</h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {l.activities.map((a) => {
                  const p = progress(a, state.entries);
                  return (
                    <Link key={a.id} href={`/games/lab/${state.group.code}/${a.id}`} className="card flex items-center gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-lg">
                      <span className="text-4xl">{a.icon}</span>
                      <span className="flex-1">
                        <span className="block text-xs text-slate-500">نشاط {a.num}</span>
                        <span className="block font-bold text-royal-900">{a.title}</span>
                        <span className="text-xs font-bold text-slate-500">{p.complete ? "✅ مكتمل" : p.done || p.reports.length ? `⏳ ${p.done}/${p.total}` : "لم يبدأ"} {"⭐".repeat(p.stars)}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
