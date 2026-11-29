/** أنواع الملفات الخارجية ومواضعها في المجلة (مشترك بين الخادم والمتصفح) */
export const DOC_KINDS: Record<string, { label: string; icon: string }> = {
  plan: { label: "الخطة", icon: "🗓️" },
  report: { label: "تقرير", icon: "📑" },
  attendance: { label: "كشف حضور / توقيعات", icon: "🖊️" },
  letter: { label: "كتاب رسمي", icon: "✉️" },
  image: { label: "صورة / تصميم", icon: "🖼️" },
  other: { label: "ملف آخر", icon: "📎" },
};

export const DOC_PLACEMENTS: Record<string, string> = {
  after_intro: "بعد المقدمة (مثل ملف الخطة)",
  activity: "داخل صفحة النشاط المرتبط",
  appendix: "في الملاحق آخر المجلة",
  none: "لا يدخل في المجلة",
};

export function docType(mime: string, url = "") {
  const m = mime.toLowerCase();
  const u = url.toLowerCase().split("?")[0];
  if (m === "application/pdf" || u.endsWith(".pdf")) return "pdf" as const;
  if (m.startsWith("image/") || /\.(jpe?g|png|webp|gif)$/.test(u)) return "image" as const;
  if (m.includes("word") || /\.docx?$/.test(u)) return "word" as const;
  if (m.includes("sheet") || m.includes("excel") || /\.xlsx?$/.test(u)) return "excel" as const;
  if (m.includes("presentation") || m.includes("powerpoint") || /\.pptx?$/.test(u)) return "ppt" as const;
  return "file" as const;
}

export const DOC_TYPE_ICON = { pdf: "📕", image: "🖼️", word: "📘", excel: "📗", ppt: "📙", file: "📎" } as const;

export function formatBytes(n: number) {
  if (!n) return "";
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} ك.ب`;
  return `${(n / 1024 / 1024).toFixed(1)} م.ب`;
}
