export type BadgeDef = {
  code: string;
  title: string;
  icon: string;
  description: string;
};

export const BADGES: BadgeDef[] = [
  { code: "first_step", title: "الخطوة الأولى", icon: "🌱", description: "أنهى أول لعبة تعليمية" },
  { code: "sharp_mind", title: "العقل اللامع", icon: "💡", description: "حصل على 80% فأكثر في لعبة" },
  { code: "perfect", title: "العلامة الكاملة", icon: "💯", description: "حصل على العلامة الكاملة في لعبة" },
  { code: "persistent", title: "المثابر", icon: "🔁", description: "لعب 5 مرات أو أكثر" },
  { code: "centurion", title: "جامع النقاط", icon: "⭐", description: "جمع 300 نقطة أو أكثر" },
  { code: "legend", title: "فارس التعاون", icon: "🏇", description: "جمع 1000 نقطة أو أكثر" },
];

export const BADGE_MAP = Object.fromEntries(BADGES.map((b) => [b.code, b])) as Record<string, BadgeDef>;

/** يحدد الشارات المستحقة بناءً على آخر نتيجة وإحصاءات الطالب */
export function earnedBadges(last: { score: number; maxScore: number }, totals: { games: number; points: number }) {
  const codes: string[] = [];
  if (totals.games >= 1) codes.push("first_step");
  if (last.maxScore > 0 && last.score / last.maxScore >= 0.8) codes.push("sharp_mind");
  if (last.maxScore > 0 && last.score >= last.maxScore) codes.push("perfect");
  if (totals.games >= 5) codes.push("persistent");
  if (totals.points >= 300) codes.push("centurion");
  if (totals.points >= 1000) codes.push("legend");
  return codes;
}
