"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { answerBonus, type GameProps } from "./registry";
import { cn } from "@/lib/utils";

/* ===== أدوات مساعدة ===== */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const ri = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

/** قراءة النص صوتياً بالعربية (إن دعم المتصفح ذلك) */
export function speak(text: string) {
  try {
    const s = window.speechSynthesis;
    if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "ar-SA";
    u.rate = 0.85;
    s.speak(u);
  } catch {
    /* لا شيء */
  }
}

/** يبني خيارات من الإجابة الصحيحة + مشتتات فريدة، ويعيد الخيارات ورقم الصحيح */
export function buildOptions<T>(correct: T, distractors: T[], n = 4, key: (x: T) => string = String): { options: T[]; answer: number } {
  const seen = new Set([key(correct)]);
  const list: T[] = [];
  for (const d of shuffle(distractors)) {
    if (!seen.has(key(d))) {
      seen.add(key(d));
      list.push(d);
    }
    if (list.length >= n - 1) break;
  }
  const options = shuffle([correct, ...list]);
  return { options, answer: options.findIndex((o) => key(o) === key(correct)) };
}

/* ===== شاشة اختيار المستوى ===== */
export type Level = { id: 1 | 2; label: string; sub: string; icon: string };

export function LevelGate({ levels, icon, children }: { levels: Level[]; icon: string; children: (level: 1 | 2) => ReactNode }) {
  const [level, setLevel] = useState<1 | 2 | null>(null);
  if (level) return <>{children(level)}</>;
  return (
    <div className="mx-auto max-w-xl p-6 text-center">
      <div className="text-6xl">{icon}</div>
      <h3 className="mt-3 font-display text-2xl font-black text-royal-900">اختر مستواك</h3>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {levels.map((l) => (
          <button key={l.id} onClick={() => setLevel(l.id)} className="rounded-3xl bg-gradient-to-br from-emerald-500 to-royal-600 p-6 text-white shadow-lg transition hover:scale-105 active:scale-95">
            <div className="text-5xl">{l.icon}</div>
            <div className="mt-2 font-display text-xl font-black">{l.label}</div>
            <div className="text-sm opacity-90">{l.sub}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

export const LEVELS_DEFAULT: Level[] = [
  { id: 1, label: "المستوى الأول", sub: "الصف الأول والثاني", icon: "🌱" },
  { id: 2, label: "المستوى الثاني", sub: "الصف الثالث والرابع", icon: "🌳" },
];

/* ===== لعبة الاختيارات بجولات (10 نقاط، و5 للمحاولة الثانية) ===== */
export type Round = {
  say: string; // النص المقروء صوتياً
  title: string;
  visual?: ReactNode;
  options: ReactNode[];
  answer: number;
  note?: string;
  cols?: 1 | 2 | 3 | 4;
};

const COLORS = ["bg-royal-500", "bg-emerald-500", "bg-gold-500", "bg-rose-500"];
const PRAISE = ["🌟 ممتاز!", "👏 أحسنت!", "🎉 رائع!", "💪 بطل!", "✨ ما شاء الله!"];

export function ChoiceGame({ rounds, onFinish }: { rounds: Round[]; onFinish: GameProps["onFinish"] }) {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [state, setState] = useState<"ask" | "right" | "reveal">("ask");
  const start = useRef(Date.now());
  const qStart = useRef(0);
  const [bonus, setBonus] = useState(0);
  const r = rounds[i];

  useEffect(() => {
    qStart.current = Date.now();
    speak(r.say);
    return () => {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        /* لا شيء */
      }
    };
  }, [r]);

  function choose(idx: number) {
    if (state !== "ask" || wrong.includes(idx)) return;
    if (idx === r.answer) {
      setScore((s) => s + (wrong.length === 0 ? 10 : 5));
      if (wrong.length === 0) setBonus((b) => b + answerBonus(Date.now() - qStart.current));
      setState("right");
    } else if (wrong.length >= 1) {
      setWrong([...wrong, idx]);
      setState("reveal");
    } else {
      setWrong([idx]);
    }
  }

  function next() {
    if (i + 1 >= rounds.length) {
      onFinish({ score: Math.min(100, score), maxScore: 100, durationSec: Math.round((Date.now() - start.current) / 1000), speedBonus: bonus });
      return;
    }
    qStart.current = Date.now();
    setI(i + 1);
    setWrong([]);
    setState("ask");
  }

  const cols = r.cols ?? (r.options.length === 3 ? 1 : 2);
  return (
    <div className="mx-auto max-w-2xl space-y-5 p-4 sm:p-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-1.5">
          {rounds.map((_, k) => (
            <span key={k} className={cn("h-3 w-3 rounded-full", k < i ? "bg-emerald-500" : k === i ? "bg-gold-500 ring-2 ring-gold-300" : "bg-slate-200")} />
          ))}
        </div>
        <span className="flex gap-2">
          <span className="chip bg-sky-100 text-sky-700">⚡ {bonus}</span>
          <span className="chip bg-gold-100 text-gold-700">⭐ {score}</span>
        </span>
      </div>

      <div className="card p-6 text-center">
        <button onClick={() => speak(r.say)} className="mb-3 rounded-full bg-royal-50 px-4 py-2 text-sm font-bold text-royal-700 active:scale-95" aria-label="اقرأ السؤال">🔊 اسمع السؤال</button>
        <h2 className="font-display text-2xl font-black leading-10 text-royal-950 sm:text-3xl">{r.title}</h2>
        {r.visual && <div className="mt-4 select-none">{r.visual}</div>}
      </div>

      <div className={cn("grid gap-3", cols === 1 && "grid-cols-1", cols === 2 && "grid-cols-2", cols === 3 && "grid-cols-3", cols === 4 && "grid-cols-4")}>
        {r.options.map((o, idx) => {
          const isRight = idx === r.answer;
          const cls =
            state === "ask"
              ? wrong.includes(idx)
                ? "bg-slate-300 text-slate-500 line-through"
                : `${COLORS[idx % 4]} text-white hover:brightness-110`
              : isRight
                ? "bg-emerald-600 text-white ring-4 ring-emerald-300"
                : wrong.includes(idx)
                  ? "bg-rose-500 text-white opacity-80"
                  : "bg-slate-200 text-slate-400";
          return (
            <button key={idx} onClick={() => choose(idx)} disabled={state !== "ask"} className={cn("min-h-20 rounded-3xl p-4 text-3xl font-black shadow-md transition active:scale-95 sm:text-4xl", cls)}>
              {o}
            </button>
          );
        })}
      </div>

      {state === "ask" && wrong.length === 1 && <p className="text-center text-lg font-bold text-amber-700">🤔 قريب! حاول مرة أخرى</p>}
      {state !== "ask" && (
        <div className={cn("card p-5 text-center", state === "right" ? "bg-emerald-50" : "bg-amber-50")}>
          <div className="text-2xl font-black">{state === "right" ? PRAISE[i % PRAISE.length] : "🙂 لا بأس! الإجابة الصحيحة ظهرت باللون الأخضر"}</div>
          {r.note && <p className="mt-1 text-slate-600">{r.note}</p>}
          <button className="btn-primary mt-3 px-8 py-3 text-xl" onClick={next}>{i + 1 >= rounds.length ? "النتيجة 🏁" : "التالي ←"}</button>
        </div>
      )}
    </div>
  );
}

/** صف رموز كبيرة (إيموجي) */
export function Emojis({ e, n, className }: { e: string; n: number; className?: string }) {
  return <span className={cn("inline-block break-words text-4xl leading-[1.3] tracking-wide sm:text-5xl", className)}>{Array.from({ length: n }, () => e).join("")}</span>;
}
