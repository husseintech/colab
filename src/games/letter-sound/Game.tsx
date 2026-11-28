"use client";

import { useMemo } from "react";
import type { GameProps } from "../registry";
import { ChoiceGame, LevelGate, LEVELS_DEFAULT, buildOptions, shuffle, type Round } from "../kit";

type W = { e: string; w: string; l: string };
const WORDS: W[] = [
  { e: "🦁", w: "أسد", l: "أ" }, { e: "🦆", w: "بطة", l: "ب" }, { e: "🍎", w: "تفاحة", l: "ت" }, { e: "🦊", w: "ثعلب", l: "ث" },
  { e: "🐪", w: "جمل", l: "ج" }, { e: "🐎", w: "حصان", l: "ح" }, { e: "🐑", w: "خروف", l: "خ" }, { e: "🐔", w: "دجاجة", l: "د" },
  { e: "🌽", w: "ذرة", l: "ذ" }, { e: "🦒", w: "زرافة", l: "ز" }, { e: "🐟", w: "سمكة", l: "س" }, { e: "☀️", w: "شمس", l: "ش" },
  { e: "🚀", w: "صاروخ", l: "ص" }, { e: "🐸", w: "ضفدع", l: "ض" }, { e: "✈️", w: "طائرة", l: "ط" }, { e: "🍇", w: "عنب", l: "ع" },
  { e: "☁️", w: "غيمة", l: "غ" }, { e: "🦋", w: "فراشة", l: "ف" }, { e: "🌙", w: "قمر", l: "ق" }, { e: "📖", w: "كتاب", l: "ك" },
  { e: "🍋", w: "ليمون", l: "ل" }, { e: "🍌", w: "موزة", l: "م" }, { e: "⭐", w: "نجمة", l: "ن" }, { e: "🌹", w: "وردة", l: "و" },
];
const LETTERS = Array.from(new Set(WORDS.map((x) => x.l)));

function make(level: 1 | 2): Round[] {
  const items = shuffle(WORDS).slice(0, 10);
  return items.map((it, k) => {
    if (level === 1 || k % 3 === 0) {
      // أيّ صورة تبدأ بحرف كذا؟
      const wrongs = WORDS.filter((x) => x.l !== it.l);
      const { options, answer } = buildOptions(it, shuffle(wrongs).slice(0, 6), 3, (x) => x.l);
      return {
        say: `أيّ صورة تبدأ بحرف ${it.l}؟`,
        title: "أيّ صورة تبدأ بحرف",
        visual: <div className="font-display text-8xl font-black text-royal-700">{it.l}</div>,
        options: options.map((o) => (
          <span key={o.w} className="flex flex-col items-center gap-1"><span className="text-5xl">{o.e}</span><span className="text-xl">{o.w}</span></span>
        )),
        answer,
        cols: 3,
        note: `${it.w} تبدأ بحرف ${it.l}`,
      } as Round;
    }
    const { options, answer } = buildOptions(it.l, LETTERS);
    return {
      say: `ما الحرف الأول في كلمة ${it.w}؟`,
      title: "ما الحرف الأول؟",
      visual: <div className="flex flex-col items-center"><span className="text-7xl">{it.e}</span><span className="mt-2 font-display text-4xl font-black text-royal-700">{it.w}</span></div>,
      options,
      answer,
      note: `${it.w} تبدأ بحرف ${it.l}`,
    } as Round;
  });
}

function Play({ level, onFinish }: { level: 1 | 2; onFinish: GameProps["onFinish"] }) {
  const rounds = useMemo(() => make(level), [level]);
  return <ChoiceGame rounds={rounds} onFinish={onFinish} />;
}

export default function Game({ onFinish }: GameProps) {
  return (
    <LevelGate icon="🔤" levels={LEVELS_DEFAULT}>
      {(l) => <Play level={l} onFinish={onFinish} />}
    </LevelGate>
  );
}
