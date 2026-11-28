"use client";

import { useEffect, useState } from "react";
import Counter from "./Counter";

type Stats = {
  activities: number;
  peerSessions: number;
  certificates: number;
  participants: number;
  gamePlayers: number;
  volunteers: number;
};

const ITEMS: { key: keyof Stats; label: string; icon: string; tone: string }[] = [
  { key: "activities", label: "نشاطاً منفذاً وموثقاً", icon: "📸", tone: "from-royal-500 to-royal-700" },
  { key: "peerSessions", label: "جلسة «أقران العطاء»", icon: "🎓", tone: "from-emerald-500 to-emerald-700" },
  { key: "certificates", label: "شهادة تعاون صادرة", icon: "📜", tone: "from-gold-400 to-gold-600" },
  { key: "participants", label: "طالباً في الألعاب والتطوع", icon: "🤝", tone: "from-teal-500 to-teal-700" },
];

/** لوحة إحصائيات حية: تُعرض القيم الأولية من الخادم وتُحدَّث تلقائياً كل 30 ثانية */
export default function LiveStats({ initial }: { initial: Stats }) {
  const [stats, setStats] = useState(initial);

  useEffect(() => {
    const id = setInterval(async () => {
      try {
        const r = await fetch("/api/stats", { cache: "no-store" });
        if (r.ok) setStats(await r.json());
      } catch {
        /* تجاهل أخطاء الشبكة المؤقتة */
      }
    }, 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {ITEMS.map((it) => (
        <div key={it.key} className="card relative overflow-hidden p-5 text-center md:p-6">
          <div className={`mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br ${it.tone} text-2xl shadow-lg`}>
            {it.icon}
          </div>
          <div className="font-display text-4xl font-black text-royal-900 md:text-5xl">
            <Counter value={stats[it.key]} />
          </div>
          <div className="mt-1 text-sm font-semibold text-slate-600">{it.label}</div>
          {it.key === "participants" && (
            <div className="mt-2 text-xs text-slate-500">
              {stats.gamePlayers.toLocaleString("ar-EG")} في الألعاب • {stats.volunteers.toLocaleString("ar-EG")} متطوعاً
            </div>
          )}
        </div>
      ))}
      <div className="col-span-2 flex items-center justify-center gap-2 text-xs text-slate-500 lg:col-span-4">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
        </span>
        بيانات حية من قاعدة البيانات — تتحدث تلقائياً
      </div>
    </div>
  );
}
