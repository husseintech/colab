"use client";

import { useMemo } from "react";
import type { GameProps } from "../registry";
import { ChoiceGame, LevelGate, LEVELS_DEFAULT, Emojis, buildOptions, pick, ri, type Round } from "../kit";

const EMO = ["🍎", "⭐", "🐟", "🎈", "🍪", "🌸", "🐥", "⚽"];
const NAMES = ["سلمى", "أحمد", "ليلى", "يوسف", "مريم", "عمر"];

const Big = ({ children }: { children: React.ReactNode }) => (
  <div dir="ltr" className="font-display text-6xl font-black text-royal-700 sm:text-7xl">{children}</div>
);

function make(level: 1 | 2): Round[] {
  const rounds: Round[] = [];
  for (let k = 0; k < 10; k++) {
    const add = k % 2 === 0;
    const e = pick(EMO);
    let ans = 0;
    let title = "";
    let say = "";
    let visual: React.ReactNode;
    if (level === 1) {
      if (add) {
        const a = ri(1, 6), b = ri(1, 10 - a);
        ans = a + b; title = "كم المجموع؟"; say = `${a} زائد ${b}. كم المجموع؟`;
        visual = (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Emojis e={e} n={a} /><span className="text-5xl font-black text-emerald-600">＋</span><Emojis e={e} n={b} />
          </div>
        );
      } else {
        const a = ri(3, 10), b = ri(1, a - 1);
        ans = a - b; title = "كم يتبقّى؟"; say = `كان عندنا ${a}، ذهب منها ${b}. كم يتبقّى؟`;
        visual = (
          <div className="space-y-2">
            <Emojis e={e} n={a} />
            <div className="text-xl font-black text-rose-600">يذهب {b}</div>
          </div>
        );
      }
    } else if (k % 5 === 4) {
      // مسألة قصيرة
      const name = pick(NAMES);
      const a = ri(8, 20), b = ri(2, 7);
      if (add) {
        ans = a + b; title = "كم صار عندها الآن؟"; say = `مع ${name} ${a}، وأُعطيت ${b} أخرى. كم صار معها؟`;
        visual = <p className="text-2xl font-bold leading-10">مع <b className="text-royal-700">{name}</b> {a} {e}<br />وأُعطيت {b} {e} أخرى</p>;
      } else {
        ans = a - b; title = "كم بقي معها؟"; say = `مع ${name} ${a}، أعطت ${b} لصديقتها. كم بقي معها؟`;
        visual = <p className="text-2xl font-bold leading-10">مع <b className="text-royal-700">{name}</b> {a} {e}<br />أعطت {b} {e} لصديقتها</p>;
      }
    } else if (add) {
      const a = ri(11, 49), b = ri(5, 40);
      ans = a + b; title = "اجمع"; say = `${a} زائد ${b}`;
      visual = <Big>{a} + {b} = ؟</Big>;
    } else {
      const a = ri(25, 90), b = ri(5, a - 5);
      ans = a - b; title = "اطرح"; say = `${a} ناقص ${b}`;
      visual = <Big>{a} − {b} = ؟</Big>;
    }
    const near = level === 1 ? [1, -1, 2, -2, 3] : [1, -1, 2, -2, 10, -10];
    const { options, answer } = buildOptions(ans, near.map((d) => ans + d).filter((x) => x >= 0));
    rounds.push({ say, title, visual, options, answer });
  }
  return rounds;
}

function Play({ level, onFinish }: { level: 1 | 2; onFinish: GameProps["onFinish"] }) {
  const rounds = useMemo(() => make(level), [level]);
  return <ChoiceGame rounds={rounds} onFinish={onFinish} />;
}

export default function Game({ onFinish }: GameProps) {
  return (
    <LevelGate icon="➕" levels={[{ id: 1, label: "بالصور", sub: "الصف الأول والثاني (حتى 10)", icon: "🍎" }, { id: 2, label: "بالأرقام", sub: "الصف الثالث والرابع", icon: "🧮" }]}>
      {(l) => <Play level={l} onFinish={onFinish} />}
    </LevelGate>
  );
}
