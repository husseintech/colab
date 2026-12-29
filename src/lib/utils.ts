export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
export function arNum(n: number | string) {
  return String(n).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);
}

/** عدد الأنشطة بصيغة عربية سليمة */
export function activitiesLabel(n: number) {
  if (n === 0) return "لا أنشطة بعد";
  if (n === 1) return "نشاط واحد";
  if (n === 2) return "نشاطان";
  return `${n.toLocaleString("ar-EG")} ${n % 100 >= 3 && n % 100 <= 10 ? "أنشطة" : "نشاطاً"}`;
}

export function formatDate(d: string | Date | null | undefined) {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d.length === 10 ? d + "T00:00:00" : d) : d;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("ar-PS", { year: "numeric", month: "long", day: "numeric" }).format(date);
}

/** يحوّل روابط يوتيوب / جوجل درايف / فيميو إلى رابط تضمين صالح للـ iframe */
export function toEmbedUrl(url: string): { type: "iframe" | "video"; src: string } {
  const u = url.trim();
  const yt = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return { type: "iframe", src: `https://www.youtube.com/embed/${yt[1]}` };
  const gd = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (gd) return { type: "iframe", src: `https://drive.google.com/file/d/${gd[1]}/preview` };
  const vm = u.match(/vimeo\.com\/(\d+)/);
  if (vm) return { type: "iframe", src: `https://player.vimeo.com/video/${vm[1]}` };
  const fb = u.includes("facebook.com") || u.includes("fb.watch");
  if (fb) return { type: "iframe", src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u)}&show_text=false` };
  return { type: "video", src: u };
}

/** يحوّل رابط صورة على جوجل درايف إلى رابط عرض مباشر */
export function toImageUrl(url: string) {
  const u = url.trim();
  // أشكال روابط جوجل درايف: file/d/ID · open?id=ID · uc?id=ID · uc?export=view&id=ID · thumbnail?id=ID · docs.google.com/uc?id=ID
  const gd =
    u.match(/drive\.google\.com\/(?:file\/(?:u\/\d+\/)?d\/)([\w-]{10,})/) ??
    u.match(/(?:drive|docs)\.google\.com\/[\w/]*?(?:open|uc|thumbnail)\?(?:[^#\s]*&)?id=([\w-]{10,})/);
  if (gd) return `https://lh3.googleusercontent.com/d/${gd[1]}=w1200`;
  return u;
}

/** رابط تنزيل مباشر لملف على جوجل درايف (رابط /view يعيد صفحة لا ملفاً)؛ بقية الروابط كما هي */
export function driveDownloadUrl(url: string) {
  const u = url.trim();
  const gd =
    u.match(/drive\.google\.com\/(?:file\/(?:u\/\d+\/)?d\/)([\w-]{10,})/) ??
    u.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#\s]*&)?id=([\w-]{10,})/);
  return gd ? `https://drive.google.com/uc?export=download&id=${gd[1]}` : u;
}

export function lines(s: string | null | undefined) {
  return (s ?? "")
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean);
}

export function randomCode(len = 8) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  const arr = new Uint32Array(len);
  crypto.getRandomValues(arr);
  for (const v of arr) out += chars[v % chars.length];
  return out;
}

/** صورة مصغرة لفيديو (يوتيوب / جوجل درايف)، أو "" إن تعذر — ويُستخدم عندها غلاف النشاط */
export function videoThumb(url: string) {
  const u = url.trim();
  const yt = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg`;
  const gd = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (gd) return `https://drive.google.com/thumbnail?id=${gd[1]}&sz=w640`;
  return "";
}
