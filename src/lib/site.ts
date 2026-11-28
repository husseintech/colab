export const SITE = {
  name: "قيمة التعاون داخل المدارس",
  school: "مدرسة ذكور المنصور الأساسية",
  directorate: "مديرية التربية والتعليم / يطا",
  ministry: "وزارة التربية والتعليم العالي",
  principal: "حسين حمامده",
  principalTitle: "مدير المدرسة",
  year: "2026/2027",
};

export type DomainKey = "planning" | "achievement" | "social" | "environment";

export const DOMAINS: Record<
  DomainKey,
  { title: string; short: string; icon: string; color: string; ring: string; bg: string; desc: string }
> = {
  planning: {
    title: "مجال التخطيط",
    short: "التخطيط",
    icon: "🧭",
    color: "text-royal-700",
    ring: "ring-royal-200",
    bg: "from-royal-600 to-royal-800",
    desc: "تخطيط تشاركي يُشرك جميع مكونات المجتمع المدرسي في رسم أولويات التعاون.",
  },
  achievement: {
    title: "مجال التحصيل الدراسي",
    short: "التحصيل",
    icon: "📚",
    color: "text-emerald-700",
    ring: "ring-emerald-200",
    bg: "from-emerald-600 to-emerald-800",
    desc: "توظيف التعاون بين الأقران والتعلم الجماعي لرفع مستوى التحصيل.",
  },
  social: {
    title: "مجال العلاقات الاجتماعية",
    short: "العلاقات",
    icon: "🤝",
    color: "text-amber-700",
    ring: "ring-amber-200",
    bg: "from-amber-500 to-amber-700",
    desc: "بناء علاقات إيجابية قائمة على العمل التطوعي والحوار البنّاء والشراكة المجتمعية.",
  },
  environment: {
    title: "مجال البيئة المدرسية",
    short: "البيئة",
    icon: "🌿",
    color: "text-teal-700",
    ring: "ring-teal-200",
    bg: "from-teal-600 to-teal-800",
    desc: "بيئة مدرسية جميلة ومحفزة يصنعها الجميع بروح الفريق.",
  },
};

export const DOMAIN_ORDER: DomainKey[] = ["planning", "achievement", "social", "environment"];

export type SectionKey =
  | "taawun-portal"
  | "partnership-survey"
  | "peers-of-giving"
  | "group-challenges"
  | "volunteer-team"
  | "shura-platform"
  | "community-council"
  | "eco-footprint"
  | "professional-twinning"
  | "honor-board";

export type Section = {
  key: SectionKey;
  num: number;
  domain: DomainKey;
  title: string;
  icon: string;
  summary: string;
  goals: string[];
};

export const SECTIONS: Section[] = [
  {
    key: "taawun-portal",
    num: 1,
    domain: "planning",
    title: "بوابة «تعاون» الرقمية",
    icon: "🗓️",
    summary: "الخطة الإجرائية الزمنية الكاملة للمبادرة في جدول تفاعلي قابل للتصفية حسب المجال والحالة.",
    goals: ["إتاحة الخطة لجميع المعنيين بشفافية", "متابعة نسب الإنجاز أولاً بأول", "ربط كل نشاط بمؤشرات أداء واضحة"],
  },
  {
    key: "partnership-survey",
    num: 2,
    domain: "planning",
    title: "استفتاء الشراكة المدرسية",
    icon: "🗳️",
    summary: "استبانة إلكترونية يشارك فيها المعلمون والمرشد والطلبة وأولياء الأمور لاختيار أولويات الأنشطة.",
    goals: ["إشراك المجتمع المدرسي في صنع القرار", "بناء الخطة على أولويات حقيقية", "عرض النتائج فورياً بشفافية"],
  },
  {
    key: "peers-of-giving",
    num: 3,
    domain: "achievement",
    title: "مبادرة «أقران العطاء»",
    icon: "🎓",
    summary: "نظام تقوية أكاديمية يتطوع فيه الطلبة المتميزون لمساعدة زملائهم مع توثيق كل جلسة.",
    goals: ["رفع التحصيل لدى الطلبة المتعثرين", "تعزيز ثقة المتميزين بأنفسهم", "ترسيخ ثقافة العطاء بين الأقران"],
  },
  {
    key: "group-challenges",
    num: 4,
    domain: "achievement",
    title: "تحديات التعلم الجماعية",
    icon: "🧩",
    summary: "أنشطة صفية وألعاب جماعية قائمة على توزيع الأدوار والعمل بروح الفريق.",
    goals: ["تعلم نشط قائم على التعاون", "تنمية مهارات القيادة وتوزيع الأدوار", "تحويل الحصة إلى تجربة ممتعة"],
  },
  {
    key: "volunteer-team",
    num: 5,
    domain: "social",
    title: "فريق المنصور التطوعي",
    icon: "🫒",
    summary: "فريق طلابي تطوعي لخدمة المجتمع المحلي في يطا، مثل حملات قطف الزيتون والمبادرات المجتمعية.",
    goals: ["تعزيز الانتماء للمجتمع المحلي", "غرس قيمة العمل التطوعي", "ربط المدرسة بمحيطها"],
  },
  {
    key: "shura-platform",
    num: 6,
    domain: "social",
    title: "منبر الشورى الطلابي",
    icon: "💬",
    summary: "منصة إرشاد رقمية سرية بإشراف المرشد التربوي لاستقبال المقترحات وحل النزاعات بالحوار البنّاء.",
    goals: ["إيصال صوت الطالب بأمان", "حل النزاعات بالحوار", "تعزيز ثقافة الشورى والمسؤولية"],
  },
  {
    key: "community-council",
    num: 7,
    domain: "social",
    title: "مجلس الشراكة المجتمعية",
    icon: "🏛️",
    summary: "توثيق اللقاءات والمبادرات المشتركة مع أولياء الأمور ومؤسسات المجتمع المحلي.",
    goals: ["تفعيل دور أولياء الأمور", "بناء شراكات مع المؤسسات المحلية", "تكامل أدوار المدرسة والمجتمع"],
  },
  {
    key: "eco-footprint",
    num: 8,
    domain: "environment",
    title: "مشروع «بصمتنا البيئية»",
    icon: "⛲",
    summary: "أعمال جماعية لتجميل المدرسة ونظافتها: النافورة الحجرية، أحواض الزهور، وجدول الصفوف المناوبة.",
    goals: ["بيئة مدرسية نظيفة وجميلة", "مسؤولية مشتركة عن المرافق", "تنمية الذوق الجمالي"],
  },
  {
    key: "professional-twinning",
    num: 9,
    domain: "environment",
    title: "يوم التوأمة المهنية",
    icon: "🔄",
    summary: "تبادل الأدوار والخبرات بين المعلمين والعاملين في المدرسة لتعميق روح الفريق الواحد.",
    goals: ["تبادل الخبرات المهنية", "تقدير أدوار جميع العاملين", "تعزيز العمل بروح الفريق"],
  },
  {
    key: "honor-board",
    num: 10,
    domain: "environment",
    title: "لوحة شرف التعاون «فرسان التعاون»",
    icon: "🏆",
    summary: "معرض أسبوعي لأسماء الطلبة والصفوف المتميزة في التعاون.",
    goals: ["تحفيز السلوك التعاوني", "التكريم المستمر والعادل", "صناعة قدوات إيجابية"],
  },
];

export const SECTION_MAP = Object.fromEntries(SECTIONS.map((s) => [s.key, s])) as Record<SectionKey, Section>;

export function isSectionKey(v: string): v is SectionKey {
  return v in SECTION_MAP;
}

export const RESPONDENT_TYPES: Record<string, string> = {
  teacher: "معلم/ة",
  counselor: "المرشد التربوي",
  student: "طالب",
  parent: "ولي أمر",
};

export const PLAN_STATUS: Record<string, { label: string; cls: string }> = {
  planned: { label: "مخطط", cls: "bg-slate-100 text-slate-700" },
  in_progress: { label: "قيد التنفيذ", cls: "bg-amber-100 text-amber-800" },
  done: { label: "منجز", cls: "bg-emerald-100 text-emerald-800" },
};

export const REQUEST_STATUS: Record<string, { label: string; cls: string }> = {
  pending: { label: "قيد المراجعة", cls: "bg-amber-100 text-amber-800" },
  approved: { label: "مقبول", cls: "bg-emerald-100 text-emerald-800" },
  rejected: { label: "مرفوض", cls: "bg-rose-100 text-rose-800" },
};

export const SHURA_KINDS: Record<string, string> = {
  suggestion: "مقترح",
  conflict: "طلب حل نزاع",
  concern: "مشكلة أو قلق",
};

export const SHURA_STATUS: Record<string, { label: string; cls: string }> = {
  new: { label: "جديد", cls: "bg-sky-100 text-sky-800" },
  in_review: { label: "قيد المتابعة", cls: "bg-amber-100 text-amber-800" },
  resolved: { label: "تمت المعالجة", cls: "bg-emerald-100 text-emerald-800" },
};

export const GRADES = [
  "الأول",
  "الثاني",
  "الثالث",
  "الرابع",
  "الخامس",
  "السادس",
  "السابع",
  "الثامن",
  "التاسع",
  "العاشر",
];
