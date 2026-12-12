"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ROOM_KINDS, ROOM_SUBJECTS } from "@/lib/rooms";

type R = { code: string; title: string; kind: keyof typeof ROOM_KINDS; subject: string; grade: string; startAt: string; count: number; players: number; phase: string; secondsPerQ: number };

const PHASE: Record<string, { t: string; c: string }> = {
  waiting: { t: "⏳ لم تبدأ", c: "bg-amber-100 text-amber-800" },
  question: { t: "🔴 جارية الآن", c: "bg-rose-100 text-rose-700" },
  reveal: { t: "🔴 جارية الآن", c: "bg-rose-100 text-rose-700" },
  finished: { t: "انتهت", c: "bg-slate-200 text-slate-600" },
};

export default function RoomList() {
  const router = useRouter();
  const [rooms, setRooms] = useState<R[] | null>(null);
  const [code, setCode] = useState("");

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const r = await fetch("/api/rooms", { cache: "no-store" });
      if (r.ok && alive) setRooms((await r.json()).rooms);
    };
    load();
    const t = setInterval(load, 5000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  return (
    <div className="space-y-6">
      <form
        className="card flex flex-wrap items-center gap-3 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (code.trim()) router.push(`/games/rooms/${code.trim()}`);
        }}
      >
        <span className="font-display text-lg font-extrabold text-royal-900">🔑 لديك رمز غرفة؟</span>
        <input className="input w-44 text-center text-xl font-black tracking-widest" dir="ltr" inputMode="numeric" maxLength={5} placeholder="12345" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
        <button className="btn-primary">ادخل</button>
      </form>

      {rooms === null ? (
        <p className="p-10 text-center text-slate-400">جارٍ التحميل...</p>
      ) : !rooms.length ? (
        <div className="card p-12 text-center text-slate-500">
          <div className="text-5xl">🏁</div>
          <p className="mt-3 font-bold">لا توجد غرف حالياً. سيُعلن المعلم عن موعد التحدي القادم!</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {rooms.map((r) => {
            const p = PHASE[r.phase];
            return (
              <Link key={r.code} href={`/games/rooms/${r.code}`} className="card group p-5 transition hover:-translate-y-1 hover:shadow-xl">
                <div className="flex items-center justify-between">
                  <span className={`chip ${p.c}`}>{p.t}</span>
                  <span className="font-mono text-sm text-slate-400" dir="ltr">#{r.code}</span>
                </div>
                <h3 className="mt-3 font-display text-xl font-extrabold text-royal-900">{ROOM_KINDS[r.kind].icon} {r.title}</h3>
                <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600">
                  <span className="chip bg-royal-50 text-royal-700">{ROOM_SUBJECTS[r.subject as keyof typeof ROOM_SUBJECTS]}</span>
                  <span className="chip bg-slate-100">{r.count} {r.kind === "puzzle" ? "قطعة" : "سؤالاً"}</span>
                  <span className="chip bg-slate-100">{r.grade ? `الصف ${r.grade}` : "كل الصفوف"}</span>
                  <span className="chip bg-slate-100">👥 {r.players}</span>
                </div>
                <p className="mt-3 text-sm text-slate-500">
                  الموعد: {new Date(r.startAt).toLocaleString("ar", { weekday: "long", hour: "2-digit", minute: "2-digit" })}
                </p>
                <span className="btn-primary mt-4 w-full">{r.phase === "finished" ? "عرض النتائج" : "ادخل الغرفة ←"}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
