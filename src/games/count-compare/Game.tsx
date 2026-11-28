"use client";

import { useMemo } from "react";
import type { GameProps } from "../registry";
import { ChoiceGame, LevelGate, LEVELS_DEFAULT, Emojis, buildOptions, pick, ri, shuffle, type Round } from "../kit";

const EMO = ["🍎", "⭐", "🐟", "🎈", "🚗", "🌸", "🐥", "⚽"];

function make(level: 1 | 2): Round[] {
  const max = level === 1 ? 10 : 25;
  const rounds: Round[] = [];
  for (let k = 0; k < 10; k++) {
    const kind = level === 1 ? (k % 3 === 2 ? "cmp" : "count") : ["count", "cmp", "num", "next"][k % 4];
    if (kind === "count") {
      const n = ri(2, max);
      const e = pick(EMO);
      const { options, answer } = buildOptions(n, [n - 1, n + 1, n - 2, n + 2, n + 3, n - 3].filter((x) => x > 0));
      rounds.push({ say: "كم عدد الأشياء؟ عُدّها جيداً", title: "كم عددها؟", visual: <Emojis e={e} n={n} />, options, answer });
    } else if (kind === "cmp") {
      const a = ri(2, max);
      let b = ri(2, max);
      if (b === a) b = a < max ? a + 1 : a - 1;
      const [e1, e2] = shuffle(EMO).slice(0, 2);
      rounds.push({
        say: "أيّ مجموعة فيها أكثر؟",
        title: "أيّ مجموعة فيها أكثر؟",
        visual: (
          <div className="space-y-3 text-start">
            <div className="rounded-2xl bg-royal-50 p-3"><div className="text-sm font-bold text-royal-700">المجموعة الأولى</div><Emojis e={e1} n={a} /></div>
            <div className="rounded-2xl bg-emerald-50 p-3"><div className="text-sm font-bold text-emerald-700">المجموعة الثانية</div><Emojis e={e2} n={b} /></div>
          </div>
        ),
        options: ["الأولى", "الثانية"],
        answer: a > b ? 0 : 1,
        cols: 2,
      });
    } else if (kind === "num") {
      const a = ri(10, 99);
      let b = ri(10, 99);
      if (a === b) b = a + 1;
      rounds.push({ say: "أيّ عدد أكبر؟", title: "أيّ عدد أكبر؟", options: [a, b], answer: a > b ? 0 : 1, cols: 2 });
    } else {
      const n = ri(11, 98);
      const before = Math.random() < 0.5;
      const c = before ? n - 1 : n + 1;
      const { options, answer } = buildOptions(c, [c + 1, c - 1, c + 2, c - 2, c + 10]);
      rounds.push({ say: `ما العدد الذي يأتي ${before ? "قبل" : "بعد"} ${n}؟`, title: `ما العدد الذي يأتي ${before ? "قبل" : "بعد"}`, visual: <div className="font-display text-7xl font-black text-royal-700">{n}</div>, options, answer });
    }
  }
  return rounds;
}

function Play({ level, onFinish }: { level: 1 | 2; onFinish: GameProps["onFinish"] }) {
  const rounds = useMemo(() => make(level), [level]);
  return <ChoiceGame rounds={rounds} onFinish={onFinish} />;
}

export default function Game({ onFinish }: GameProps) {
  return (
    <LevelGate icon="🔢" levels={LEVELS_DEFAULT}>
      {(l) => <Play level={l} onFinish={onFinish} />}
    </LevelGate>
  );
}
