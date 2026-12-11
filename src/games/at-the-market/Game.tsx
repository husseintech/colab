"use client";

import { useEffect, useRef, useState } from "react";
import { answerBonus, type GameProps } from "../registry";
import { MARKET_WORDS, marketOptions, type MarketWord } from "@/lib/market-words";
import { cn } from "@/lib/utils";
import WordPic from "./WordPic";

/* ===== أدوات ===== */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** قراءة الكلمة بالإنجليزية (إن دعم المتصفح ذلك) */
function speakEn(text: string) {
  try {
    const s = window.speechSynthesis;
    if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = 0.8;
    u.pitch = 1.1;
    s.speak(u);
  } catch {
    /* لا شيء */
  }
}

type Round = { word: MarketWord; mode: "pic" | "listen"; options: MarketWord[] };

const ROUNDS = 10;

function makeRounds(level: 1 | 2): Round[] {
  // نفضّل كلمات الدرس الأصلية، ونضيف من الكلمات الإضافية
  const core = shuffle(MARKET_WORDS.filter((w) => w.core));
  const extra = shuffle(MARKET_WORDS.filter((w) => !w.core));
  const chosen = shuffle([...core.slice(0, 8), ...extra.slice(0, 2)]).slice(0, ROUNDS);
  return chosen.map((word, k) => {
    const mode = level === 2 && k % 3 === 2 ? "listen" : "pic";
    return { word, mode, options: marketOptions(word, level === 1 ? 3 : 4, level === 2) };
  });
}

const PRAISE = [
  { en: "Excellent!", ar: "مميز!", icon: "🌟" },
  { en: "Great job!", ar: "عمل رائع!", icon: "🎉" },
  { en: "Wonderful!", ar: "رائع!", icon: "🏆" },
  { en: "Super!", ar: "سوبر!", icon: "🚀" },
  { en: "Amazing!", ar: "مذهل!", icon: "✨" },
];
const TRY_AGAIN = [
  { en: "You can do it! Try again 💪", ar: "أنت قادر، حاول مجدداً" },
  { en: "You're great, but the answer slipped away! 🌈", ar: "أنت رائع ولكن خانتك المعلومة" },
  { en: "Almost there! One more try ⭐", ar: "اقتربت! حاول مرة أخرى" },
];
const OPTION_COLORS = ["bg-royal-500", "bg-emerald-500", "bg-gold-500", "bg-rose-500"];
const BALLOONS = ["🎈", "🎈", "🎈", "🎈"];
const BALLOON_BG = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7", "#ec4899"];

type Piece = { left: number; delay: number; dur: number; size: number; kind: "balloon" | "choc" | "star"; color: string };

function makeConfetti(): Piece[] {
  const out: Piece[] = [];
  for (let k = 0; k < 9; k++) out.push({ left: 4 + Math.random() * 92, delay: Math.random() * 0.5, dur: 2.2 + Math.random() * 1.2, size: 38 + Math.random() * 22, kind: "balloon", color: BALLOON_BG[k % BALLOON_BG.length] });
  for (let k = 0; k < 10; k++) out.push({ left: Math.random() * 96, delay: Math.random() * 0.9, dur: 1.6 + Math.random() * 1.2, size: 26 + Math.random() * 16, kind: "choc", color: "" });
  for (let k = 0; k < 6; k++) out.push({ left: Math.random() * 96, delay: Math.random() * 0.8, dur: 1.4 + Math.random(), size: 20 + Math.random() * 14, kind: "star", color: "" });
  return out;
}

/* ===== شاشة اختيار المستوى ===== */
function Gate({ onPick }: { onPick: (l: 1 | 2) => void }) {
  return (
    <div className="mx-auto max-w-xl p-6 text-center" dir="ltr" lang="en">
      <div className="animate-float text-7xl">🛒</div>
      <h3 className="mt-3 font-display text-3xl font-black text-royal-900">At the Market</h3>
      <p className="mt-1 text-lg font-bold text-slate-600">Choose your level <span dir="rtl" className="block text-sm font-semibold text-slate-500">اختر مستواك</span></p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <button onClick={() => onPick(1)} className="rounded-3xl bg-gradient-to-br from-emerald-500 to-royal-600 p-6 text-white shadow-lg transition hover:scale-105 active:scale-95">
          <div className="text-5xl">🌱</div>
          <div className="mt-2 font-display text-xl font-black">Level 1</div>
          <div className="text-sm opacity-90">Pictures &amp; words (Grades 1–2)</div>
        </button>
        <button onClick={() => onPick(2)} className="rounded-3xl bg-gradient-to-br from-amber-500 to-rose-600 p-6 text-white shadow-lg transition hover:scale-105 active:scale-95">
          <div className="text-5xl">🌳</div>
          <div className="mt-2 font-display text-xl font-black">Level 2</div>
          <div className="text-sm opacity-90">Listen &amp; match too (Grades 3–4)</div>
        </button>
      </div>
    </div>
  );
}

/* ===== اللعبة ===== */
function Play({ level, onFinish }: { level: 1 | 2; onFinish: GameProps["onFinish"] }) {
  const [rounds] = useState(() => makeRounds(level));
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [state, setState] = useState<"ask" | "right" | "reveal">("ask");
  const [confetti, setConfetti] = useState<Piece[]>([]);
  const [tryMsg, setTryMsg] = useState(0);
  const [startedAt] = useState(() => Date.now());
  const qStart = useRef(0);
  const [bonus, setBonus] = useState(0);
  const r = rounds[i];
  const answerIdx = r.options.findIndex((o) => o.id === r.word.id);
  const praise = PRAISE[i % PRAISE.length];

  // قراءة الكلمة تلقائياً في جولات الاستماع
  useEffect(() => {
    qStart.current = Date.now();
    if (r.mode === "listen") speakEn(r.word.en);
    return () => {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        /* لا شيء */
      }
    };
  }, [r]);

  function next() {
    if (i + 1 >= rounds.length) {
      onFinish({ score: Math.min(100, score), maxScore: 100, durationSec: Math.round((Date.now() - startedAt) / 1000), speedBonus: bonus });
      return;
    }
    qStart.current = Date.now();
    setI(i + 1);
    setWrong([]);
    setConfetti([]);
    setState("ask");
  }

  // الانتقال التلقائي بعد الإجابة الصحيحة
  useEffect(() => {
    if (state !== "right") return;
    const t = setTimeout(next, 2400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, i]);

  function choose(idx: number) {
    if (state !== "ask" || wrong.includes(idx)) return;
    if (idx === answerIdx) {
      setScore((s) => s + (wrong.length === 0 ? 10 : 5));
      if (wrong.length === 0) setBonus((b) => b + answerBonus(Date.now() - qStart.current));
      setConfetti(makeConfetti());
      setState("right");
      speakEn(r.word.en);
    } else if (wrong.length >= 1) {
      setWrong([...wrong, idx]);
      setState("reveal");
      speakEn(r.word.en);
    } else {
      setWrong([idx]);
      setTryMsg((m) => m + 1);
    }
  }

  const cols = r.mode === "listen" ? "grid-cols-2" : r.options.length === 3 ? "grid-cols-1" : "grid-cols-2";
  const tm = TRY_AGAIN[tryMsg % TRY_AGAIN.length];

  return (
    <div className="relative mx-auto max-w-2xl space-y-5 p-4 sm:p-6" dir="ltr" lang="en">
      {/* التقدّم */}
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

      {/* السؤال */}
      <div className="card p-6 text-center">
        {r.mode === "pic" ? (
          <>
            <div className="text-lg font-bold text-royal-700">What is this? <span dir="rtl" className="text-sm font-semibold text-slate-500">— ما اسم هذه الصورة؟</span></div>
            <div key={i} className="animate-pop mt-3 inline-grid place-items-center rounded-[2rem] bg-gradient-to-br from-amber-50 to-emerald-50 p-6 ring-4 ring-white shadow-inner">
              <div className="animate-float">
                <WordPic id={r.word.id} size={150} />
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="text-lg font-bold text-royal-700">Listen and find the picture <span dir="rtl" className="text-sm font-semibold text-slate-500">— استمع واختر الصورة</span></div>
            <button onClick={() => speakEn(r.word.en)} className="mt-3 rounded-3xl bg-royal-50 px-8 py-4 font-display text-4xl font-black text-royal-800 shadow active:scale-95" aria-label="Listen">
              🔊 {r.word.en}
            </button>
          </>
        )}
      </div>

      {/* الخيارات */}
      <div className={cn("grid gap-3", cols)}>
        {r.options.map((o, idx) => {
          const isRight = idx === answerIdx;
          const cls =
            state === "ask"
              ? wrong.includes(idx)
                ? "bg-slate-300 text-slate-500 line-through"
                : `${OPTION_COLORS[idx % 4]} text-white hover:brightness-110`
              : isRight
                ? "bg-emerald-600 text-white ring-4 ring-emerald-300"
                : wrong.includes(idx)
                  ? "bg-rose-500 text-white opacity-80"
                  : "bg-slate-200 text-slate-400";
          return (
            <button
              key={o.id}
              onClick={() => choose(idx)}
              disabled={state !== "ask"}
              className={cn("grid min-h-20 place-items-center rounded-3xl p-3 font-display text-2xl font-black shadow-md transition active:scale-95 sm:text-3xl", wrong.includes(idx) && state === "ask" && "animate-shake", cls)}
            >
              {r.mode === "listen" ? (
                <span className={cn(state !== "ask" && !isRight && "opacity-40")}><WordPic id={o.id} size={80} /></span>
              ) : (
                o.en
              )}
            </button>
          );
        })}
      </div>

      {/* رسالة المحاولة الثانية */}
      {state === "ask" && wrong.length === 1 && (
        <div className="animate-pop rounded-3xl bg-amber-100 p-4 text-center">
          <div className="text-xl font-black text-amber-800">{tm.en}</div>
          <div dir="rtl" className="mt-1 text-base font-bold text-amber-700">{tm.ar}</div>
        </div>
      )}

      {/* كشف الإجابة بعد فشل المحاولتين */}
      {state === "reveal" && (
        <div className="card animate-pop bg-amber-50 p-5 text-center">
          <div className="flex items-center justify-center gap-3 text-3xl font-black text-emerald-700">
            <WordPic id={r.word.id} size={56} /> {r.word.en}
          </div>
          <div className="mt-2 text-xl font-black text-amber-800">Good try! You will get it next time 🌟</div>
          <div dir="rtl" className="font-bold text-amber-700">محاولة جميلة! {r.word.ar} — في المرة القادمة ستنجح</div>
          <button className="btn-primary mt-4 px-8 py-3 text-xl" onClick={next}>{i + 1 >= rounds.length ? "Finish 🏁" : "Next →"}</button>
        </div>
      )}

      {/* التعزيز عند الإجابة الصحيحة */}
      {state === "right" && (
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-live="polite">
          {confetti.map((p, k) => (
            <span
              key={k}
              className={p.kind === "balloon" ? "mk-rise" : "mk-fall"}
              style={{
                left: `${p.left}%`,
                fontSize: p.size,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.dur}s`,
                ...(p.kind === "balloon" ? { filter: `drop-shadow(0 0 0 ${p.color}) hue-rotate(${(k * 47) % 360}deg)` } : {}),
              }}
            >
              {p.kind === "balloon" ? BALLOONS[k % BALLOONS.length] : p.kind === "choc" ? "🍫" : "⭐"}
            </span>
          ))}
          <div className="absolute inset-0 grid place-items-center">
            <div className="animate-pop rounded-[2.5rem] bg-white/95 px-10 py-8 text-center shadow-2xl ring-8 ring-gold-300">
              <div className="text-6xl">{praise.icon}</div>
              <div className="mt-1 bg-gradient-to-l from-rose-500 via-amber-500 to-emerald-600 bg-clip-text font-display text-5xl font-black text-transparent sm:text-6xl">{praise.en}</div>
              <div dir="rtl" className="mt-1 font-display text-2xl font-black text-royal-800">{praise.ar}</div>
              <div className="mt-2 text-lg font-bold text-slate-500">{r.word.en} ✔</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Game({ onFinish }: GameProps) {
  const [level, setLevel] = useState<1 | 2 | null>(null);
  if (!level) return <Gate onPick={setLevel} />;
  return <Play level={level} onFinish={onFinish} />;
}
