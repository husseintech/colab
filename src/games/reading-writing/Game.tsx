"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { answerBonus, nowMs, type GameProps } from "../registry";
import { cn } from "@/lib/utils";

/* ===== بنك الكلمات ===== */
type Word = { word: string; emoji: string; hint: string };
const WORDS: Word[] = [
  { word: "كتاب", emoji: "📖", hint: "نقرأ فيه" },
  { word: "قلم", emoji: "✏️", hint: "نكتب به" },
  { word: "شمس", emoji: "☀️", hint: "تضيء النهار" },
  { word: "قمر", emoji: "🌙", hint: "يضيء الليل" },
  { word: "زيتون", emoji: "🫒", hint: "شجرة مباركة في فلسطين" },
  { word: "مدرسة", emoji: "🏫", hint: "نتعلم فيها" },
  { word: "تفاحة", emoji: "🍎", hint: "فاكهة حمراء" },
  { word: "سمكة", emoji: "🐟", hint: "تعيش في الماء" },
  { word: "شجرة", emoji: "🌳", hint: "لها جذع وأغصان" },
  { word: "بيت", emoji: "🏠", hint: "نسكن فيه" },
  { word: "وردة", emoji: "🌹", hint: "زهرة جميلة" },
  { word: "نجمة", emoji: "⭐", hint: "تلمع في السماء" },
  { word: "ساعة", emoji: "⏰", hint: "تخبرنا بالوقت" },
  { word: "مفتاح", emoji: "🔑", hint: "نفتح به الباب" },
  { word: "حصان", emoji: "🐎", hint: "حيوان سريع" },
  { word: "فراشة", emoji: "🦋", hint: "حشرة ملونة" },
  { word: "طائرة", emoji: "✈️", hint: "تطير في السماء" },
  { word: "كرة", emoji: "⚽", hint: "نلعب بها" },
  { word: "باب", emoji: "🚪", hint: "ندخل منه" },
  { word: "جمل", emoji: "🐪", hint: "سفينة الصحراء" },
];

/* أزواج إملائية: الصحيح والخطأ الشائع */
const SPELLING: { right: string; wrong: string[]; emoji: string }[] = [
  { right: "مدرسة", wrong: ["مدرسه", "مدرصة"], emoji: "🏫" },
  { right: "هذا", wrong: ["هاذا", "هازا"], emoji: "👉" },
  { right: "لكن", wrong: ["لاكن", "لكين"], emoji: "🔀" },
  { right: "شجرة", wrong: ["شجره", "شجرت"], emoji: "🌳" },
  { right: "سماء", wrong: ["سماأ", "سما"], emoji: "🌌" },
  { right: "مستشفى", wrong: ["مستشفا", "مسطشفى"], emoji: "🏥" },
  { right: "إنسان", wrong: ["انسان", "إنصان"], emoji: "🧍" },
  { right: "تعاون", wrong: ["تعاوون", "تآون"], emoji: "🤝" },
  { right: "ذهب", wrong: ["زهب", "ظهب"], emoji: "🚶" },
  { right: "صديق", wrong: ["سديق", "صدييق"], emoji: "🧑‍🤝‍🧑" },
];

const ALPHABET = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي".split("");

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Round =
  | { kind: "missing"; w: Word; idx: number; choices: string[] }
  | { kind: "arrange"; w: Word; letters: { ch: string; id: number }[] }
  | { kind: "spelling"; emoji: string; right: string; choices: string[] };

function buildRounds(): Round[] {
  const words = shuffle(WORDS);
  const rounds: Round[] = [];
  // 4 جولات: الحرف الناقص
  for (const w of words.slice(0, 4)) {
    const chars = [...w.word];
    const idx = Math.floor(Math.random() * chars.length);
    const right = chars[idx];
    const others = shuffle(ALPHABET.filter((c) => c !== right)).slice(0, 3);
    rounds.push({ kind: "missing", w, idx, choices: shuffle([right, ...others]) });
  }
  // 3 جولات: ترتيب الحروف
  for (const w of words.slice(4, 7)) {
    let letters = shuffle([...w.word].map((ch, id) => ({ ch, id })));
    if (letters.map((l) => l.ch).join("") === w.word) letters = [...letters].reverse();
    rounds.push({ kind: "arrange", w, letters });
  }
  // 3 جولات: الكتابة الصحيحة
  for (const s of shuffle(SPELLING).slice(0, 3)) {
    rounds.push({ kind: "spelling", emoji: s.emoji, right: s.right, choices: shuffle([s.right, ...s.wrong]) });
  }
  return shuffle(rounds);
}

const POINTS_PER_ROUND = 10;
const TOTAL_ROUNDS = 10;

export default function ReadingWritingGame({ onFinish }: GameProps) {
  const [rounds, setRounds] = useState<Round[]>([]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<"right" | "wrong" | null>(null);
  const [picked, setPicked] = useState<{ ch: string; id: number }[]>([]);
  const [attempts, setAttempts] = useState(0);
  const startRef = useRef(0);
  const qStart = useRef(0);
  const [bonus, setBonus] = useState(0);

  useEffect(() => {
    // تجهيز الجولات بعد التحميل في المتصفح لتجنب اختلاف العشوائية بين الخادم والمتصفح
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRounds(buildRounds());
    startRef.current = Date.now();
    qStart.current = Date.now();
  }, []);

  const round = rounds[i];
  const progress = useMemo(() => (i / TOTAL_ROUNDS) * 100, [i]);

  function next(gained: number, bonusGained = 0) {
    const newScore = score + gained;
    const newBonus = bonus + bonusGained;
    setScore(newScore);
    setBonus(newBonus);
    setTimeout(() => {
      setFeedback(null);
      setPicked([]);
      setAttempts(0);
      if (i + 1 >= TOTAL_ROUNDS) {
        onFinish({ score: newScore, maxScore: TOTAL_ROUNDS * POINTS_PER_ROUND, durationSec: Math.round((Date.now() - startRef.current) / 1000), speedBonus: newBonus });
      } else {
        qStart.current = Date.now();
        setI(i + 1);
      }
    }, 900);
  }

  function answer(isRight: boolean) {
    if (feedback === "right") return;
    if (isRight) {
      setFeedback("right");
      next(attempts === 0 ? POINTS_PER_ROUND : Math.round(POINTS_PER_ROUND / 2), attempts === 0 ? answerBonus(nowMs() - qStart.current, 5, 15000) : 0);
    } else {
      setFeedback("wrong");
      if (attempts >= 1) {
        next(0);
      } else {
        setAttempts(1);
        setTimeout(() => setFeedback(null), 600);
      }
    }
  }

  if (!round) return <div className="p-10 text-center text-slate-500">جارٍ تجهيز التحدي...</div>;

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex items-center justify-between text-sm font-bold">
        <span className="chip bg-royal-100 text-royal-800">الجولة {(i + 1).toLocaleString("ar-EG")} / {TOTAL_ROUNDS.toLocaleString("ar-EG")}</span>
        <span className="flex gap-2">
          <span className="chip bg-sky-100 text-sky-700">⚡ {bonus}</span>
          <span className="chip bg-gold-100 text-gold-800">⭐ {score.toLocaleString("ar-EG")} نقطة</span>
        </span>
      </div>
      <div className="mb-8 h-2.5 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full rounded-full bg-gradient-to-l from-emerald-500 to-royal-600 transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>

      <div
        className={cn(
          "card p-6 text-center transition md:p-10",
          feedback === "right" && "ring-4 ring-emerald-400",
          feedback === "wrong" && "animate-shake ring-4 ring-rose-400",
        )}
      >
        {round.kind === "missing" && (
          <>
            <p className="font-bold text-slate-500">أكمل الحرف الناقص</p>
            <div className="my-4 text-7xl">{round.w.emoji}</div>
            <div className="mb-8 flex justify-center gap-1 font-naskh text-6xl font-bold text-royal-900" dir="rtl">
              {[...round.w.word].map((ch, k) => (
                <span key={k} className={cn(k === round.idx && "min-w-12 rounded-lg border-b-4 border-dashed border-gold-500 text-gold-500")}>
                  {k === round.idx ? (feedback === "right" ? ch : "؟") : ch}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-4 gap-3">
              {round.choices.map((c) => (
                <button
                  key={c}
                  onClick={() => answer(c === [...round.w.word][round.idx])}
                  className="rounded-2xl bg-royal-50 py-4 font-naskh text-4xl font-bold text-royal-800 ring-1 ring-royal-200 transition hover:-translate-y-1 hover:bg-royal-100"
                >
                  {c}
                </button>
              ))}
            </div>
          </>
        )}

        {round.kind === "arrange" && (
          <>
            <p className="font-bold text-slate-500">رتّب الحروف لتكوين الكلمة</p>
            <div className="my-4 text-7xl">{round.w.emoji}</div>
            <p className="text-sm text-slate-500">تلميح: {round.w.hint}</p>
            <div className="my-6 flex min-h-20 flex-wrap justify-center gap-2 rounded-2xl bg-slate-50 p-3 ring-1 ring-dashed ring-slate-300">
              {picked.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setPicked((p) => p.filter((x) => x.id !== l.id))}
                  className="h-14 w-14 rounded-xl bg-emerald-500 font-naskh text-3xl font-bold text-white shadow"
                >
                  {l.ch}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {round.letters
                .filter((l) => !picked.some((p) => p.id === l.id))
                .map((l) => (
                  <button
                    key={l.id}
                    onClick={() => {
                      const np = [...picked, l];
                      setPicked(np);
                      if (np.length === round.letters.length) {
                        const ok = np.map((x) => x.ch).join("") === round.w.word;
                        answer(ok);
                        if (!ok) setTimeout(() => setPicked([]), 600);
                      }
                    }}
                    className="h-14 w-14 rounded-xl bg-gold-100 font-naskh text-3xl font-bold text-gold-900 ring-1 ring-gold-300 transition hover:-translate-y-1"
                  >
                    {l.ch}
                  </button>
                ))}
            </div>
          </>
        )}

        {round.kind === "spelling" && (
          <>
            <p className="font-bold text-slate-500">اختر الكتابة الصحيحة</p>
            <div className="my-6 text-7xl">{round.emoji}</div>
            <div className="grid gap-3 sm:grid-cols-3">
              {round.choices.map((c) => (
                <button
                  key={c}
                  onClick={() => answer(c === round.right)}
                  className="rounded-2xl bg-white py-5 font-naskh text-4xl font-bold text-royal-900 ring-2 ring-slate-200 transition hover:-translate-y-1 hover:ring-royal-400"
                >
                  {c}
                </button>
              ))}
            </div>
          </>
        )}

        <div className="mt-6 h-8 font-bold">
          {feedback === "right" && <span className="animate-pop inline-block text-emerald-600">أحسنت! 🎉</span>}
          {feedback === "wrong" && <span className="text-rose-600">{attempts >= 1 ? "حاول مرة أخرى في الجولة القادمة 💪" : "حاول مرة أخرى!"}</span>}
        </div>
      </div>
    </div>
  );
}
