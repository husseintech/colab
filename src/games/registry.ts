/**
 * سجل الألعاب التعليمية — البنية المرنة (Modular).
 * لإضافة لعبة جديدة:
 *   1) أنشئ مكوّن اللعبة في src/games/<slug>/Game.tsx (يستقبل GameProps ويستدعي onFinish).
 *   2) أضف تعريفها هنا (slug, title, maxScore ...).
 *   3) أضف المكوّن إلى خريطة GAME_COMPONENTS في src/games/components.tsx.
 * يتولى النظام تلقائياً: حفظ النقاط، منح الشارات، ولوحة المتصدرين.
 */
export type GameMeta = {
  slug: string;
  title: string;
  subject: string;
  description: string;
  icon: string;
  color: string; // تدرّج Tailwind
  maxScore: number;
  grades: string;
  available: boolean;
};

export const GAMES: GameMeta[] = [
  {
    slug: "reading-writing",
    title: "تحدي القراءة والكتابة",
    subject: "اللغة العربية",
    description: "أكمل الحرف الناقص، ورتّب الحروف لتكوين الكلمة، واختر الكتابة الصحيحة. عشر جولات ممتعة!",
    icon: "✍️",
    color: "from-royal-500 to-royal-700",
    maxScore: 100,
    grades: "الأول – الرابع",
    available: true,
  },
  {
    slug: "morph-scale",
    title: "الميزان الصرفي",
    subject: "اللغة العربية",
    description: "زِن الكلمات على أوزانها الصرفية (فَعَلَ، فاعِل، مَفْعول...). قريباً.",
    icon: "⚖️",
    color: "from-amber-500 to-amber-700",
    maxScore: 100,
    grades: "الخامس – العاشر",
    available: false,
  },
  {
    slug: "science-lab",
    title: "مختبر العلوم التعاوني",
    subject: "العلوم",
    description: "تحديات علمية جماعية تعتمد على توزيع الأدوار داخل الفريق. قريباً.",
    icon: "🔬",
    color: "from-emerald-500 to-emerald-700",
    maxScore: 100,
    grades: "الخامس – التاسع",
    available: false,
  },
];

export const GAME_MAP = Object.fromEntries(GAMES.map((g) => [g.slug, g])) as Record<string, GameMeta>;

export type GameProps = {
  onFinish: (result: { score: number; maxScore: number; durationSec: number }) => void;
};
