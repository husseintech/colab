"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { answerBonus, type GameProps } from "../registry";
import { LevelGate, shuffle, speak } from "../kit";
import { cn } from "@/lib/utils";

const PAIRS = [
  { id: "cat", e: "🐱", w: "قطة" }, { id: "dog", e: "🐶", w: "كلب" }, { id: "fish", e: "🐟", w: "سمكة" }, { id: "bird", e: "🐦", w: "عصفور" },
  { id: "camel", e: "🐪", w: "جمل" }, { id: "horse", e: "🐴", w: "حصان" }, { id: "apple", e: "🍎", w: "تفاحة" }, { id: "banana", e: "🍌", w: "موزة" },
  { id: "tree", e: "🌳", w: "شجرة" }, { id: "house", e: "🏠", w: "بيت" },
];

type Card = { key: string; pair: string; face: "pic" | "word"; e: string; w: string };

function Board({ pairsCount, onFinish }: { pairsCount: number; onFinish: GameProps["onFinish"] }) {
  const cards = useMemo<Card[]>(() => {
    const chosen = shuffle(PAIRS).slice(0, pairsCount);
    return shuffle(
      chosen.flatMap((p) => [
        { key: `${p.id}-a`, pair: p.id, face: "pic" as const, e: p.e, w: p.w },
        { key: `${p.id}-b`, pair: p.id, face: "word" as const, e: p.e, w: p.w },
      ]),
    );
  }, [pairsCount]);
  const [open, setOpen] = useState<string[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const lock = useRef(false);
  const start = useRef(Date.now());

  useEffect(() => {
    if (done.length === cards.length && cards.length) {
      const score = Math.max(40, 100 - Math.max(0, moves - pairsCount) * 6);
      const dur = Math.round((Date.now() - start.current) / 1000);
      // لا أسئلة هنا: مكافأة السرعة حسب زمن إنهاء اللوحة (حتى 40 نقطة)
      const speedBonus = answerBonus(dur * 1000, 40, pairsCount * 15000);
      const t = setTimeout(() => onFinish({ score, maxScore: 100, durationSec: dur, speedBonus }), 900);
      return () => clearTimeout(t);
    }
  }, [done, cards.length, moves, pairsCount, onFinish]);

  function flip(c: Card) {
    if (lock.current || open.includes(c.key) || done.includes(c.key)) return;
    const now = [...open, c.key];
    setOpen(now);
    if (c.face === "word") speak(c.w);
    if (now.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = now.map((k) => cards.find((x) => x.key === k)!);
      lock.current = true;
      setTimeout(() => {
        if (a.pair === b.pair) setDone((d) => [...d, a.key, b.key]);
        setOpen([]);
        lock.current = false;
      }, a.pair === b.pair ? 500 : 1000);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 p-4 sm:p-6">
      <div className="text-center">
        <h2 className="font-display text-2xl font-black text-royal-900">طابِق الصورة مع كلمتها 🧠</h2>
        <div className="mt-2 flex justify-center gap-3 text-sm font-bold">
          <span className="chip bg-royal-50 text-royal-700">المحاولات: {moves}</span>
          <span className="chip bg-emerald-100 text-emerald-700">الأزواج: {done.length / 2} / {pairsCount}</span>
        </div>
      </div>
      <div className={cn("grid gap-3", pairsCount <= 4 ? "grid-cols-4" : "grid-cols-3 sm:grid-cols-4")}>
        {cards.map((c) => {
          const shown = open.includes(c.key) || done.includes(c.key);
          return (
            <button
              key={c.key}
              onClick={() => flip(c)}
              className={cn(
                "grid aspect-square place-items-center rounded-2xl text-center shadow-md transition active:scale-95",
                done.includes(c.key) ? "bg-emerald-100 ring-2 ring-emerald-400" : shown ? "bg-white ring-2 ring-royal-300" : "bg-gradient-to-br from-royal-500 to-emerald-600 text-4xl text-white",
              )}
            >
              {shown ? (c.face === "pic" ? <span className="text-5xl sm:text-6xl">{c.e}</span> : <span className="font-display text-xl font-black text-royal-800 sm:text-2xl">{c.w}</span>) : "❓"}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Game({ onFinish }: GameProps) {
  return (
    <LevelGate icon="🧠" levels={[{ id: 1, label: "ورقات قليلة", sub: "٤ أزواج", icon: "🌱" }, { id: 2, label: "ورقات أكثر", sub: "٦ أزواج", icon: "🌳" }]}>
      {(l) => <Board pairsCount={l === 1 ? 4 : 6} onFinish={onFinish} />}
    </LevelGate>
  );
}
