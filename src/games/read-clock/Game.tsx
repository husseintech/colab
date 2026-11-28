"use client";

import { useMemo } from "react";
import type { GameProps } from "../registry";
import { ChoiceGame, LevelGate, buildOptions, pick, ri, shuffle, type Round } from "../kit";

const ORD = ["", "الأولى", "الثانية", "الثالثة", "الرابعة", "الخامسة", "السادسة", "السابعة", "الثامنة", "التاسعة", "العاشرة", "الحادية عشرة", "الثانية عشرة"];

function timeText(h: number, m: number) {
  const nx = (h % 12) + 1;
  if (m === 0) return `${ORD[h]} تماماً`;
  if (m === 15) return `${ORD[h]} والربع`;
  if (m === 30) return `${ORD[h]} والنصف`;
  return `${ORD[nx]} إلا ربعاً`;
}

function Clock({ h, m }: { h: number; m: number }) {
  const hourAng = ((h % 12) + m / 60) * 30;
  const minAng = m * 6;
  const hand = (ang: number, len: number, w: number, color: string) => (
    <line x1="100" y1="100" x2={100 + len * Math.sin((ang * Math.PI) / 180)} y2={100 - len * Math.cos((ang * Math.PI) / 180)} stroke={color} strokeWidth={w} strokeLinecap="round" />
  );
  return (
    <svg viewBox="0 0 200 200" className="mx-auto h-56 w-56 sm:h-64 sm:w-64">
      <circle cx="100" cy="100" r="94" fill="#fff" stroke="#23369f" strokeWidth="8" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i + 1) * 30 * Math.PI) / 180;
        return <text key={i} x={100 + 74 * Math.sin(a)} y={100 - 74 * Math.cos(a) + 7} textAnchor="middle" fontSize="20" fontWeight="800" fill="#1f2f80">{i + 1}</text>;
      })}
      {hand(hourAng, 48, 8, "#c9921f")}
      {hand(minAng, 72, 5, "#10b981")}
      <circle cx="100" cy="100" r="6" fill="#1f2f80" />
    </svg>
  );
}

function make(level: 1 | 2): Round[] {
  const mins = level === 1 ? [0, 30] : [0, 15, 30, 45];
  return Array.from({ length: 10 }, () => {
    const h = ri(1, 12);
    const m = pick(mins);
    const ans = timeText(h, m);
    const wrongs: string[] = [];
    for (const mm of mins) wrongs.push(timeText(h, mm));
    for (let i = 0; i < 4; i++) wrongs.push(timeText(ri(1, 12), pick(mins)));
    wrongs.push(timeText(h === 12 ? 1 : h + 1, m), timeText(h === 1 ? 12 : h - 1, m));
    const { options, answer } = buildOptions(ans, shuffle(wrongs));
    return {
      say: "ماذا تُشير الساعة؟",
      title: "ما الوقت الآن؟",
      visual: <Clock h={h} m={m} />,
      options: options.map((o) => <span key={o} className="text-2xl leading-8 sm:text-3xl">{o}</span>),
      answer,
      cols: 2,
      note: `الوقت: ${ans} (${h}:${String(m).padStart(2, "0")})`,
    } as Round;
  });
}

function Play({ level, onFinish }: { level: 1 | 2; onFinish: GameProps["onFinish"] }) {
  const rounds = useMemo(() => make(level), [level]);
  return <ChoiceGame rounds={rounds} onFinish={onFinish} />;
}

export default function Game({ onFinish }: GameProps) {
  return (
    <LevelGate icon="🕒" levels={[{ id: 1, label: "تماماً والنصف", sub: "الصف الأول والثاني", icon: "🌱" }, { id: 2, label: "مع الربع", sub: "الصف الثالث والرابع", icon: "🌳" }]}>
      {(l) => <Play level={l} onFinish={onFinish} />}
    </LevelGate>
  );
}
