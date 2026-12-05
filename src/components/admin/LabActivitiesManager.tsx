"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { UNITS } from "@/lib/lab/activities";
import { cn } from "@/lib/utils";

export default function LabActivitiesManager({ hidden }: { hidden: string[] }) {
  const router = useRouter();
  const [list, setList] = useState(hidden);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");

  async function toggle(id: string, title: string) {
    const hide = !list.includes(id);
    if (hide && !confirm(`حذف نشاط «${title}» من المختبر؟ لن يظهر للطلبة، ويمكنك استرجاعه لاحقاً.`)) return;
    setBusy(id);
    setErr("");
    try {
      const r = await fetch("/api/admin/lab", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, hidden: hide }) });
      if (!r.ok) throw new Error((await r.json()).error);
      setList((l) => (hide ? [...l, id] : l.filter((x) => x !== id)));
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "تعذر الحفظ");
    }
    setBusy("");
  }

  return (
    <details className="card p-4" open>
      <summary className="cursor-pointer font-display text-lg font-extrabold text-royal-900">🗂️ أنشطة المختبر ({list.length ? `محذوف: ${list.length}` : "كلها ظاهرة"})</summary>
      {err && <p className="mt-3 rounded-xl bg-rose-50 p-3 font-bold text-rose-700">{err}</p>}
      {UNITS.map((u) => (
        <div key={u.title} className="mt-4">
          <h3 className="font-bold text-royal-800">{u.icon} {u.title}</h3>
          <ul className="mt-2 space-y-1.5">
            {u.lessons.flatMap((l) => l.activities).map((a) => {
              const off = list.includes(a.id);
              return (
                <li key={a.id} className={cn("flex items-center gap-3 rounded-xl p-2.5", off ? "bg-rose-50" : "bg-slate-50")}>
                  <span className="text-2xl">{a.icon}</span>
                  <span className={cn("flex-1 text-sm font-bold", off && "text-slate-400 line-through")}>{a.num} — {a.title}</span>
                  <button disabled={!!busy} onClick={() => toggle(a.id, a.title)} className={cn(off ? "btn-emerald" : "btn-danger", "px-3 py-1.5 text-sm")}>{off ? "↺ استرجاع" : "🗑️ حذف"}</button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </details>
  );
}
