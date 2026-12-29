"use client";

import { useEffect, useState } from "react";

type Stats = {
  activities: number;
  peerSessions: number;
  certificates: number;
  gamePlayers: number;
  volunteers: number;
  activityParticipants: number;
};

const ITEMS: { key: keyof Stats; label: string }[] = [
  { key: "activities", label: "نشاطاً موثقاً بالصور" },
  { key: "activityParticipants", label: "مشاركة في الأنشطة" },
  { key: "peerSessions", label: "جلسة «أقران العطاء»" },
  { key: "certificates", label: "شهادة تعاون صادرة" },
  { key: "volunteers", label: "متطوعاً في فريق المنصور" },
  { key: "gamePlayers", label: "طلاب جرّبوا الألعاب" },
];

/** أرقام المبادرة: تأتي من الخادم وتُحدَّث كل 30 ثانية، ولا يظهر رقم ما زال صفراً */
export default function LiveStats({ initial, extra = [] }: { initial: Stats; extra?: { value: number; label: string }[] }) {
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

  const items = [...ITEMS.map((it) => ({ value: stats[it.key], label: it.label })), ...extra].filter((x) => x.value > 0);
  return (
    <dl className="flex flex-wrap justify-between gap-x-10 gap-y-6">
      {items.map((it) => (
        <div key={it.label} className="flex flex-col-reverse">
          <dt className="mt-1 text-sm text-royal-200">{it.label}</dt>
          <dd className="font-display text-4xl font-semibold text-white md:text-5xl">{it.value.toLocaleString("ar-EG")}</dd>
        </div>
      ))}
    </dl>
  );
}
