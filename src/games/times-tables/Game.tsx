"use client";

import { useMemo } from "react";
import type { GameProps } from "../registry";
import { ChoiceGame, LevelGate, buildOptions, pick, ri, type Round } from "../kit";

function make(level: 1 | 2): Round[] {
  const tables = level === 1 ? [2, 5, 10] : [2, 3, 4, 5, 6, 7, 8, 9];
  const rounds: Round[] = [];
  for (let k = 0; k < 10; k++) {
    const a = pick(tables);
    const b = ri(1, level === 1 ? 10 : 10);
    const divide = level === 2 && k % 3 === 2;
    let ans: number, expr: string, say: string;
    if (divide) {
      expr = `${a * b} ÷ ${a} = ؟`;
      say = `${a * b} مقسومة على ${a}`;
      ans = b;
    } else {
      expr = `${a} × ${b} = ؟`;
      say = `${a} ضرب ${b}`;
      ans = a * b;
    }
    const cand = divide
      ? [ans + 1, ans - 1, ans + 2, ans - 2, ans + 3].filter((x) => x > 0)
      : [ans + a, ans - a, ans + 1, ans - 1, ans + 2 * a].filter((x) => x > 0);
    const { options, answer } = buildOptions(ans, cand);
    rounds.push({
      say,
      title: divide ? "اقسم" : "اضرب",
      visual: <div dir="ltr" className="font-display text-6xl font-black text-royal-700 sm:text-7xl">{expr}</div>,
      options,
      answer,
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
    <LevelGate icon="✖️" levels={[{ id: 1, label: "جداول سهلة", sub: "٢ و٥ و١٠", icon: "🌱" }, { id: 2, label: "كل الجداول", sub: "من ٢ إلى ٩ مع القسمة", icon: "🚀" }]}>
      {(l) => <Play level={l} onFinish={onFinish} />}
    </LevelGate>
  );
}
