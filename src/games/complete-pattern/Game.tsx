"use client";

import { useMemo } from "react";
import type { GameProps } from "../registry";
import { ChoiceGame, LevelGate, buildOptions, pick, ri, shuffle, type Round } from "../kit";

const POOL = ["🔴", "🔵", "🟢", "🟡", "⭐", "❤️", "🌙", "🍎", "🐟", "🌸"];
const P1 = ["AB", "AAB", "ABC"];
const P2 = ["ABB", "ABC", "AABB", "AABC"];

function make(level: 1 | 2): Round[] {
  const rounds: Round[] = [];
  for (let k = 0; k < 10; k++) {
    if (level === 2 && k % 4 === 3) {
      const a = ri(1, 9), s = pick([2, 3, 5, 10]);
      const seq = [a, a + s, a + 2 * s, a + 3 * s];
      const ans = a + 4 * s;
      const { options, answer } = buildOptions(ans, [ans + 1, ans - 1, ans + s, ans - s, ans + 2]);
      rounds.push({
        say: "أكمل النمط العددي",
        title: "أيّ عدد يأتي بعد ذلك؟",
        visual: <div dir="ltr" className="font-display text-5xl font-black text-royal-700">{seq.join(" , ")} , ❓</div>,
        options,
        answer,
        note: `يزداد العدد ${s} كل مرة`,
      });
      continue;
    }
    const pat = pick(level === 1 ? P1 : P2);
    const letters = Array.from(new Set(pat.split("")));
    const sym = new Map(letters.map((l, i) => [l, shuffle(POOL)[i]] as const));
    // ضمان رموز مختلفة
    const syms = shuffle(POOL).slice(0, letters.length);
    letters.forEach((l, i) => sym.set(l, syms[i]));
    const shownCount = pat.length * 2 + ri(0, pat.length - 1);
    const seq = Array.from({ length: shownCount }, (_, i) => sym.get(pat[i % pat.length])!);
    const ans = sym.get(pat[shownCount % pat.length])!;
    const { options, answer } = buildOptions(ans, POOL);
    rounds.push({
      say: "أكمل النمط. ما الشكل الذي يأتي بعد ذلك؟",
      title: "ما الذي يأتي بعد ذلك؟",
      visual: <div className="text-4xl leading-[1.5] sm:text-5xl">{seq.join(" ")} ❓</div>,
      options,
      answer,
      cols: 4,
    });
  }
  return rounds;
}

function Play({ level, onFinish }: { level: 1 | 2; onFinish: GameProps["onFinish"] }) {
  const rounds = useMemo(() => make(level), [level]);
  return <ChoiceGame rounds={rounds} onFinish={onFinish} />;
}

export default function Game({ onFinish }: GameProps) {
  return (
    <LevelGate icon="🧩" levels={[{ id: 1, label: "أنماط سهلة", sub: "الصف الأول والثاني", icon: "🔴" }, { id: 2, label: "أنماط أصعب", sub: "الصف الثالث والرابع (مع الأعداد)", icon: "🔷" }]}>
      {(l) => <Play level={l} onFinish={onFinish} />}
    </LevelGate>
  );
}
