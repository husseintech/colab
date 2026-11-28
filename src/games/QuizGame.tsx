"use client";

import { useRef, useState } from "react";
import type { GameProps } from "./registry";
import { cn } from "@/lib/utils";

export type QuizQ = { q: string; big?: string; options: string[]; answer: number; why?: string };

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** يخلط خيارات سؤال ويحدّث رقم الإجابة الصحيحة */
export function withShuffledOptions(q: string, correct: string, wrong: string[], extra?: Partial<QuizQ>): QuizQ {
  const options = shuffle([correct, ...wrong]);
  return { q, options, answer: options.indexOf(correct), ...extra };
}

const OPT = ["bg-royal-600", "bg-emerald-600", "bg-gold-500", "bg-rose-600"];

/** لعبة أسئلة متعددة الخيارات مع تغذية راجعة فورية — 10 نقاط لكل إجابة صحيحة */
export default function QuizGame({ questions, icon, onFinish }: { questions: QuizQ[]; icon: string; onFinish: GameProps["onFinish"] }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const start = useRef(Date.now());
  const q = questions[i];
  const total = questions.length;

  function pick(idx: number) {
    if (picked !== null) return;
    setPicked(idx);
    if (idx === q.answer) setCorrect((c) => c + 1);
  }

  function next() {
    if (i + 1 >= total) {
      const score = Math.round(((correct) / total) * 100);
      onFinish({ score, maxScore: 100, durationSec: Math.round((Date.now() - start.current) / 1000) });
      return;
    }
    setI(i + 1);
    setPicked(null);
  }

  const ok = picked === q.answer;
  return (
    <div className="mx-auto max-w-2xl space-y-5 p-4 sm:p-6">
      <div className="flex items-center justify-between text-sm font-bold text-slate-500">
        <span>السؤال {i + 1} / {total}</span>
        <span className="chip bg-emerald-100 text-emerald-700">✓ {correct}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(i / total) * 100}%` }} /></div>

      <div className="card p-6 text-center">
        <div className="text-5xl">{icon}</div>
        <h2 className="mt-3 font-display text-xl font-black leading-9 text-royal-950 sm:text-2xl">{q.q}</h2>
        {q.big && <div className="mt-3 font-naskh text-6xl font-black text-royal-700">{q.big}</div>}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {q.options.map((o, idx) => {
          const state =
            picked === null ? OPT[idx % 4] : idx === q.answer ? "bg-emerald-600 ring-4 ring-emerald-300" : idx === picked ? "bg-rose-600" : "bg-slate-400 opacity-60";
          return (
            <button key={idx} disabled={picked !== null} onClick={() => pick(idx)} className={cn("rounded-2xl p-4 text-lg font-extrabold text-white shadow-md transition active:scale-[0.98]", state)}>
              {o}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <div className={cn("card p-4 text-center", ok ? "bg-emerald-50" : "bg-rose-50")}>
          <div className={cn("text-lg font-black", ok ? "text-emerald-700" : "text-rose-700")}>{ok ? "🎯 أحسنت! إجابة صحيحة" : `✗ الإجابة الصحيحة: ${q.options[q.answer]}`}</div>
          {q.why && <p className="mt-1 text-sm leading-7 text-slate-600">{q.why}</p>}
          <button className="btn-primary mt-3" onClick={next}>{i + 1 >= total ? "عرض النتيجة 🏁" : "السؤال التالي ←"}</button>
        </div>
      )}
    </div>
  );
}
