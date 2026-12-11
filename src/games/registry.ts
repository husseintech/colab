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
  /** نص تمهيدي خاص باللعبة (بدلاً من النص العام) */
  intro?: string;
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
    slug: "count-compare",
    title: "عدّ وقارن",
    subject: "الرياضيات",
    description: "عدّ الصور واختر العدد، وقارن بين المجموعات، وأكمل تسلسل الأعداد.",
    icon: "🔢",
    color: "from-sky-500 to-royal-600",
    maxScore: 100,
    grades: "الأول – الرابع",
    available: true,
  },
  {
    slug: "add-sub",
    title: "جمع وطرح بالصور",
    subject: "الرياضيات",
    description: "اجمع واطرح بالصور والأرقام في مسائل ممتعة قصيرة.",
    icon: "➕",
    color: "from-emerald-500 to-teal-700",
    maxScore: 100,
    grades: "الأول – الرابع",
    available: true,
  },
  {
    slug: "times-tables",
    title: "سباق جدول الضرب",
    subject: "الرياضيات",
    description: "تدرّب على جداول الضرب والقسمة بأزرار كبيرة.",
    icon: "✖️",
    color: "from-amber-500 to-orange-600",
    maxScore: 100,
    grades: "الثالث – الرابع",
    available: true,
  },
  {
    slug: "letter-sound",
    title: "صوت الحرف",
    subject: "اللغة العربية",
    description: "اعرف الحرف الأول لكل صورة، واختر الصورة التي تبدأ بحرف معيّن.",
    icon: "🔤",
    color: "from-rose-500 to-pink-700",
    maxScore: 100,
    grades: "الأول – الرابع",
    available: true,
  },
  {
    slug: "memory-match",
    title: "ذاكرة الأزواج",
    subject: "اللغة العربية",
    description: "اقلب البطاقات وطابق الصورة مع كلمتها بذاكرتك القوية.",
    icon: "🧠",
    color: "from-violet-500 to-royal-700",
    maxScore: 100,
    grades: "الأول – الرابع",
    available: true,
  },
  {
    slug: "complete-pattern",
    title: "أكمل النمط",
    subject: "التفكير",
    description: "أكمل أنماط الألوان والأشكال، وتسلسل الأعداد في المستوى الثاني.",
    icon: "🧩",
    color: "from-cyan-500 to-emerald-600",
    maxScore: 100,
    grades: "الأول – الرابع",
    available: true,
  },
  {
    slug: "read-clock",
    title: "ما الساعة؟",
    subject: "الرياضيات",
    description: "اقرأ الساعة: تماماً، والنصف، والربع.",
    icon: "🕒",
    color: "from-indigo-500 to-royal-700",
    maxScore: 100,
    grades: "الأول – الرابع",
    available: true,
  },
  {
    slug: "right-choice",
    title: "اختر السلوك الصحيح",
    subject: "القيم والتعاون",
    description: "مواقف قصيرة من حياة المدرسة، اختر التصرف الصحيح الذي يعزّز التعاون.",
    icon: "🤝",
    color: "from-emerald-600 to-royal-700",
    maxScore: 100,
    grades: "الأول – الرابع",
    available: true,
  },
  {
    slug: "at-the-market",
    title: "At the Market — في السوق",
    subject: "اللغة الإنجليزية",
    description: "شاهد صورة الخضار والفواكه والمأكولات واختر اسمها بالإنجليزية. تعزيزات جميلة وفرصة ثانية لكل سؤال!",
    icon: "🛒",
    color: "from-orange-500 to-rose-600",
    maxScore: 100,
    grades: "الأول – الرابع",
    available: true,
  },
  {
    slug: "secret-box",
    title: "صندوق الكنز السري",
    subject: "الرياضيات",
    description: "ست مسائل ضرب وقسمة تكشف أرقام صندوق الكنز السرية… وخطأ واحد يغيّر كل الأرقام! افتح الصندوق وقابل العصفور زقزوق.",
    icon: "🗝️",
    color: "from-yellow-500 to-amber-700",
    maxScore: 100,
    grades: "الثالث – الرابع",
    available: true,
    intro: "ست مسائل في الضرب والقسمة، وكل إجابة صحيحة تكشف رقماً سرياً من أرقام الصندوق. انتبه: إجابة خاطئة واحدة تغيّر كل الأرقام وتعيدك إلى البداية بلا فرصة ثانية!",
  },
];

/**
 * مكافأة السرعة لكل سؤال: تصل إلى maxBonus نقاط للإجابة الصحيحة من المحاولة الأولى،
 * كاملة عند الإجابة الفورية وتتناقص خطياً حتى تنعدم عند انقضاء limitMs.
 */
/** الوقت الحالي بالمللي ثانية (دالة مستقلة لاستخدامها داخل معالجات الأحداث) */
export const nowMs = () => Date.now();

export function answerBonus(elapsedMs: number, maxBonus = 5, limitMs = 12000) {
  return Math.round(maxBonus * Math.max(0, Math.min(1, 1 - elapsedMs / limitMs)));
}

export const GAME_MAP = Object.fromEntries(GAMES.map((g) => [g.slug, g])) as Record<string, GameMeta>;

export type GameProps = {
  /** اسم الطالب المسجّل (إن وُجد) لاستخدامه في الترحيب */
  studentName?: string;
  onFinish: (result: { score: number; maxScore: number; durationSec: number; speedBonus?: number }) => void;
};
