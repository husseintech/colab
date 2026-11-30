import {
  DOMAINS,
  DOMAIN_ORDER,
  SECTIONS,
  PLAN_STATUS,
  REQUEST_STATUS,
  SHURA_KINDS,
  SHURA_STATUS,
  GRADES,
} from "./site";

export type FieldType = "text" | "textarea" | "number" | "date" | "select" | "boolean" | "lines";

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  list?: boolean; // يظهر في جدول العرض
  help?: string;
  readOnly?: boolean;
  wide?: boolean;
  media?: "image" | "video"; // يضيف زر رفع ملفات
};

export type Resource = {
  key: string;
  title: string;
  singular: string;
  icon: string;
  fields: Field[];
  orderBy?: string;
  allowCreate?: boolean;
  description?: string;
};

const domainOptions = DOMAIN_ORDER.map((d) => ({ value: d, label: DOMAINS[d].title }));
const sectionOptions = SECTIONS.map((s) => ({ value: s.key, label: `${s.num}. ${s.title}` }));
const gradeOptions = GRADES.map((g) => ({ value: g, label: g }));
const toOpts = (r: Record<string, { label: string } | string>) =>
  Object.entries(r).map(([value, v]) => ({ value, label: typeof v === "string" ? v : v.label }));

export const RESOURCES: Record<string, Resource> = {
  activities: {
    key: "activities",
    title: "الأنشطة الموثقة",
    singular: "نشاط",
    icon: "🗂️",
    allowCreate: true,
    description: "الأنشطة التي تظهر في سجل الإنجاز الإلكتروني ضمن المجالات الأربعة.",
    fields: [
      { name: "title", label: "عنوان النشاط", type: "text", required: true, list: true, wide: true },
      { name: "section", label: "القسم", type: "select", options: sectionOptions, required: true, list: true },
      { name: "domain", label: "المجال", type: "select", options: domainOptions, required: true, help: "يُقترح تلقائياً حسب القسم ويمكنك تغييره" },
      { name: "activityDate", label: "تاريخ التنفيذ", type: "date", list: true },
      { name: "participantsCount", label: "عدد المشاركين", type: "number", list: true },
      { name: "description", label: "وصف النشاط", type: "textarea", wide: true },
      { name: "indicators", label: "مؤشرات الإنجاز (سطر لكل مؤشر)", type: "textarea", wide: true },
      { name: "imageUrls", label: "الصور", type: "lines", media: "image", wide: true, help: "ارفع الصور من جهازك، أو الصق روابط (رابط في كل سطر)." },
      { name: "videoUrls", label: "الفيديوهات", type: "lines", media: "video", wide: true, help: "ارفع فيديو (mp4/webm حتى 300 ميغابايت)، أو الصق رابط يوتيوب/فيسبوك." },
      { name: "published", label: "منشور للعامة", type: "boolean", list: true },
    ],
  },
  plan: {
    key: "plan",
    title: "الخطة الإجرائية",
    singular: "بند في الخطة",
    icon: "🗓️",
    allowCreate: true,
    description: "بنود الخطة الإجرائية الزمنية المعروضة في بوابة «تعاون».",
    orderBy: "sortOrder",
    fields: [
      { name: "activity", label: "النشاط / الإجراء", type: "text", required: true, list: true, wide: true },
      { name: "domain", label: "المجال", type: "select", options: domainOptions, required: true, list: true },
      { name: "section", label: "القسم المرتبط", type: "select", options: [{ value: "", label: "—" }, ...sectionOptions] },
      { name: "objective", label: "الهدف", type: "textarea", wide: true },
      { name: "responsible", label: "المسؤول عن التنفيذ", type: "text", list: true },
      { name: "targetGroup", label: "الفئة المستهدفة", type: "text" },
      { name: "startDate", label: "تاريخ البدء", type: "date", list: true },
      { name: "endDate", label: "تاريخ الانتهاء", type: "date" },
      { name: "status", label: "الحالة", type: "select", options: toOpts(PLAN_STATUS), list: true },
      { name: "indicators", label: "مؤشرات الأداء", type: "textarea", wide: true },
      { name: "sortOrder", label: "الترتيب", type: "number" },
    ],
  },
  "survey-options": {
    key: "survey-options",
    title: "خيارات الاستفتاء",
    singular: "خيار",
    icon: "🗳️",
    allowCreate: true,
    description: "الأنشطة المقترحة التي يصوّت عليها المجتمع المدرسي في استفتاء الشراكة.",
    orderBy: "sortOrder",
    fields: [
      { name: "title", label: "النشاط المقترح", type: "text", required: true, list: true, wide: true },
      { name: "domain", label: "المجال", type: "select", options: domainOptions, list: true },
      { name: "active", label: "مفعّل", type: "boolean", list: true },
      { name: "sortOrder", label: "الترتيب", type: "number" },
    ],
  },
  "peer-tutors": {
    key: "peer-tutors",
    title: "طلبات أقران العطاء",
    singular: "قرين معطاء",
    icon: "🎓",
    allowCreate: true,
    description: "الطلبة المتميزون المسجلون لتقديم الدعم الأكاديمي لزملائهم.",
    fields: [
      { name: "fullName", label: "الاسم", type: "text", required: true, list: true },
      { name: "grade", label: "الصف", type: "select", options: gradeOptions, required: true, list: true },
      { name: "subject", label: "المادة", type: "text", required: true, list: true },
      { name: "availability", label: "أوقات التفرغ", type: "text" },
      { name: "phone", label: "هاتف ولي الأمر", type: "text" },
      { name: "status", label: "الحالة", type: "select", options: toOpts(REQUEST_STATUS), list: true },
    ],
  },
  "peer-sessions": {
    key: "peer-sessions",
    title: "جلسات أقران العطاء",
    singular: "جلسة",
    icon: "📝",
    allowCreate: true,
    description: "توثيق جلسات التقوية التي ينفذها الأقران المعطاؤون.",
    fields: [
      { name: "tutorId", label: "القرين المعطاء", type: "select", options: [], list: true, help: "تُحمّل القائمة من الطلبات المقبولة" },
      { name: "subject", label: "المادة", type: "text", required: true, list: true },
      { name: "topic", label: "موضوع الجلسة", type: "text", list: true },
      { name: "sessionDate", label: "تاريخ الجلسة", type: "date", list: true },
      { name: "durationMinutes", label: "المدة (دقيقة)", type: "number" },
      { name: "beneficiariesCount", label: "عدد المستفيدين", type: "number", list: true },
      { name: "beneficiaries", label: "أسماء المستفيدين", type: "textarea", wide: true },
      { name: "notes", label: "ملاحظات", type: "textarea", wide: true },
    ],
  },
  volunteers: {
    key: "volunteers",
    title: "فريق المنصور التطوعي",
    singular: "متطوع",
    icon: "🫒",
    allowCreate: true,
    description: "طلبات الانضمام إلى الفريق التطوعي.",
    fields: [
      { name: "fullName", label: "الاسم", type: "text", required: true, list: true },
      { name: "grade", label: "الصف", type: "select", options: gradeOptions, required: true, list: true },
      { name: "skills", label: "المهارات / مجال التطوع", type: "text", list: true },
      { name: "phone", label: "هاتف ولي الأمر", type: "text" },
      { name: "status", label: "الحالة", type: "select", options: toOpts(REQUEST_STATUS), list: true },
    ],
  },
  shura: {
    key: "shura",
    title: "منبر الشورى",
    singular: "رسالة",
    icon: "💬",
    allowCreate: false,
    description: "رسائل الطلبة السرية — يطّلع عليها المرشد التربوي ويرد عليها.",
    fields: [
      { name: "trackingCode", label: "رمز المتابعة", type: "text", list: true, readOnly: true },
      { name: "kind", label: "النوع", type: "select", options: toOpts(SHURA_KINDS), list: true, readOnly: true },
      { name: "content", label: "نص الرسالة", type: "textarea", wide: true, readOnly: true, list: true },
      { name: "name", label: "الاسم (إن وُجد)", type: "text", readOnly: true },
      { name: "grade", label: "الصف", type: "text", readOnly: true },
      { name: "status", label: "الحالة", type: "select", options: toOpts(SHURA_STATUS), list: true },
      { name: "counselorReply", label: "رد المرشد التربوي", type: "textarea", wide: true },
    ],
  },
  honor: {
    key: "honor",
    title: "لوحة شرف التعاون",
    singular: "تكريم",
    icon: "🏆",
    allowCreate: true,
    description: "فرسان التعاون الأسبوعيون من الطلبة والصفوف.",
    fields: [
      { name: "weekLabel", label: "الأسبوع", type: "text", required: true, list: true, help: "مثال: الأسبوع الثالث - كانون الأول" },
      { name: "weekStart", label: "بداية الأسبوع", type: "date" },
      { name: "kind", label: "النوع", type: "select", options: [{ value: "student", label: "طالب" }, { value: "class", label: "صف" }], list: true },
      { name: "name", label: "اسم الطالب / الصف", type: "text", required: true, list: true },
      { name: "grade", label: "الصف", type: "text", list: true },
      { name: "reason", label: "سبب التكريم", type: "textarea", wide: true },
    ],
  },
  certificates: {
    key: "certificates",
    title: "سجل الشهادات",
    singular: "شهادة",
    icon: "📜",
    allowCreate: false,
    description: "جميع الشهادات الصادرة من مولد الشهادات.",
    fields: [
      { name: "serial", label: "الرقم التسلسلي", type: "text", list: true, readOnly: true },
      { name: "recipientName", label: "اسم المكرَّم", type: "text", required: true, list: true },
      { name: "recipientRole", label: "الصفة", type: "text", list: true },
      { name: "title", label: "عنوان الشهادة", type: "text" },
      { name: "reason", label: "نص التكريم", type: "textarea", wide: true },
      { name: "issuedAt", label: "تاريخ الإصدار", type: "date", list: true },
    ],
  },
};
