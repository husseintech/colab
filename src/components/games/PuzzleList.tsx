/* eslint-disable @next/next/no-img-element */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type R = { code: string; title: string; image: string; grade: string; status: string; players: number };

export default function PuzzleList() {
  const router = useRouter();
  const [rooms, setRooms] = useState<R[] | null>(null);
  const [code, setCode] = useState("");

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const r = await fetch("/api/puzzle", { cache: "no-store" });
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
          if (code) router.push(`/games/puzzle/${code}`);
        }}
      >
        <span className="font-display text-lg font-extrabold text-royal-900">🔑 رمز الغرفة</span>
        <input className="input w-44 text-center text-xl font-black tracking-widest" dir="ltr" inputMode="numeric" maxLength={5} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
        <button className="btn-primary">ادخل</button>
      </form>
      {rooms === null ? (
        <p className="p-10 text-center text-slate-400">جارٍ التحميل...</p>
      ) : !rooms.length ? (
        <div className="card p-12 text-center font-bold text-slate-500">🧩 لا توجد لوحة مفتوحة الآن. سيفتحها المعلم قريباً.</div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map((r) => (
            <Link key={r.code} href={`/games/puzzle/${r.code}`} className="card overflow-hidden transition hover:-translate-y-1 hover:shadow-xl">
              <img src={r.image} alt="" className="aspect-[3/2] w-full object-cover opacity-60 blur-[2px]" />
              <div className="p-4">
                <h3 className="font-display text-lg font-extrabold text-royal-900">{r.title}</h3>
                <p className="text-sm text-slate-500">👥 {r.players} • {r.grade ? `الصف ${r.grade}` : "كل الصفوف"} • {r.status === "waiting" ? "بانتظار البدء" : "جارية الآن"}</p>
                <span className="btn-primary mt-3 w-full">ادخل ←</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
