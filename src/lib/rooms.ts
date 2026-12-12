/** منطق الغرف الجماعية المشترك (خادم + عميل): الأنواع والتوقيت والنقاط */
export const GAP_MS = 4000; // فاصل كشف الإجابة بين الأسئلة

export const ROOM_KINDS = {
  race: { label: "سباق السرعة الفردي", icon: "🏁", desc: "كل طالب يتنافس بمفرده — الأسرع والأدق يتصدّر." },
  teams: { label: "فرق متنافسة", icon: "🛡️", desc: "يُقسَّم الطلبة إلى فريقين، ومجموع نقاط الفريق يحدد الفائز." },
  coop: { label: "تحدي التعاون", icon: "🤝", desc: "الصف كله فريق واحد يسعى لبلوغ هدف جماعي معاً." },
  puzzle: { label: "ركّبها معاً (بازل جماعي)", icon: "🧩", desc: "لوحة واحدة، ولكل طالب قطعه؛ تبدأ في موعدها وتكتمل بالتعاون، وتصدر شهادة لكل مشارك." },
} as const;
export type RoomKind = keyof typeof ROOM_KINDS;

export const ROOM_SUBJECTS = {
  mixed: "منوّع",
  math: "الرياضيات",
  arabic: "اللغة العربية",
  science: "العلوم",
  english: "اللغة الإنجليزية",
  muldiv: "الضرب والقسمة (منزلتان)",
  values: "القيم والتعاون",
} as const;

export const TEAM_NAMES = ["🦅 فريق النسور", "🐆 فريق الفهود"] as const;
export const COOP_GOAL = 0.7; // نسبة الإجابات الصحيحة الجماعية المطلوبة

export type Phase = "waiting" | "question" | "reveal" | "finished";

export function roomTiming(startAtMs: number, secondsPerQ: number, count: number, nowMs: number) {
  const limit = secondsPerQ * 1000;
  const slot = limit + GAP_MS;
  const t = nowMs - startAtMs;
  if (t < 0) return { phase: "waiting" as Phase, index: 0, msLeft: -t, within: 0, endAtMs: startAtMs + count * slot };
  const index = Math.floor(t / slot);
  if (index >= count) return { phase: "finished" as Phase, index: count - 1, msLeft: 0, within: 0, endAtMs: startAtMs + count * slot };
  const within = t - index * slot;
  if (within < limit) return { phase: "question" as Phase, index, msLeft: limit - within, within, endAtMs: startAtMs + count * slot };
  return { phase: "reveal" as Phase, index, msLeft: slot - within, within, endAtMs: startAtMs + count * slot };
}

/** 60 نقطة للإجابة الصحيحة + حتى 40 نقطة مكافأة سرعة */
export function pointsFor(correct: boolean, withinMs: number, limitMs: number) {
  if (!correct) return 0;
  const ratio = Math.max(0, Math.min(1, 1 - withinMs / limitMs));
  return Math.round(60 + 40 * ratio);
}
