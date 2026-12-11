"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { GAMES } from "@/games/registry";
import { cn } from "@/lib/utils";

type Stats = Record<string, { scores: number; students: number }>;

export default function LeaderboardManager({ stats }: { stats: Stats }) {
  const router = useRouter();
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function reset(game: string, title: string) {
    const what = game === "all" ? "كل الألعاب" : `لعبة «${title}»`;
    if (!confirm(`سيتم حذف نتائج ${what} نهائياً وتصفير المتصدرين فيها.\nلا يمكن التراجع عن ذلك. هل أنت متأكد؟`)) return;
    setBusy(game);
    setMsg(null);
    const r = await fetch("/api/admin/leaderboard", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ game }) });
    const j = await r.json();
    setBusy("");
    if (!r.ok) return setMsg({ ok: false, text: j.error ?? "تعذّر الحذف" });
    setMsg({ ok: true, text: `تم حذف ${j.deleted} نتيجة من ${what} — يمكنك البدء من جديد.` });
    router.refresh();
  }

  const total = Object.values(stats).reduce((s, x) => s + x.scores, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-black text-royal-900">🏅 المتصدرون</h1>
        <p className="mt-1 text-slate-500">صفّر لوحة المتصدرين لكل لعبة على حدة لتبدأ منافسة جديدة. يُحذف سجل النتائج فقط؛ تبقى حسابات الطلبة وشاراتهم كما هي.</p>
      </div>

      {msg && <p className={cn("rounded-xl p-3 text-sm font-bold", msg.ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700")}>{msg.text}</p>}

      <div className="card divide-y divide-slate-100">
        {GAMES.map((g) => {
          const s = stats[g.slug];
          return (
            <div key={g.slug} className="flex flex-wrap items-center gap-4 p-4">
              <span className="text-3xl">{g.icon}</span>
              <div className="min-w-48 flex-1">
                <div className="font-extrabold text-royal-900">{g.title}</div>
                <div className="text-xs text-slate-500">{g.subject}</div>
              </div>
              <div className="text-sm text-slate-600">
                {s ? (
                  <>
                    <b>{s.scores}</b> نتيجة • <b>{s.students}</b> طالب
                  </>
                ) : (
                  <span className="text-slate-400">لا توجد نتائج</span>
                )}
              </div>
              <button
                className="rounded-xl bg-rose-50 px-4 py-2 text-sm font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-40"
                disabled={!s || busy !== ""}
                onClick={() => reset(g.slug, g.title)}
              >
                {busy === g.slug ? "جارٍ الحذف..." : "🗑 حذف المتصدرين"}
              </button>
            </div>
          );
        })}
      </div>

      <div className="card flex flex-wrap items-center justify-between gap-3 border-rose-200 p-4">
        <div>
          <div className="font-extrabold text-rose-700">تصفير كل الألعاب دفعة واحدة</div>
          <div className="text-xs text-slate-500">إجمالي النتائج الحالية: {total}</div>
        </div>
        <button className="btn bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-40" disabled={!total || busy !== ""} onClick={() => reset("all", "")}>
          {busy === "all" ? "جارٍ الحذف..." : "🗑 حذف جميع المتصدرين"}
        </button>
      </div>
    </div>
  );
}
