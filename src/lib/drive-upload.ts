import { fileContentType } from "./content-type";

/** رسالة تظهر بدل الرفع إلى مخزن محجوب: الملف لن يظهر للزوار إلا من Drive */
export const DRIVE_NOT_CONNECTED =
  "الرفع المباشر متوقف لأن المنصة غير مربوطة بحساب Google بعد (الإعدادات ← ربط حساب Google). حالياً: ارفع الملف إلى Google Drive، واجعله «أي شخص لديه الرابط»، ثم الصق رابطه هنا.";

/** رفع ملف مباشرة من المتصفح إلى Google Drive؛ يعيد رابط Drive */
export async function uploadToDrive(f: File, onProgress: (pct: number) => void): Promise<string> {
  const s = await fetch("/api/admin/drive/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: f.name, type: fileContentType(f), size: f.size }),
  });
  const j = (await s.json().catch(() => ({}))) as { uploadUrl?: string; error?: string };
  if (s.status === 409) throw new Error(DRIVE_NOT_CONNECTED);
  if (!s.ok || !j.uploadUrl) throw new Error(j.error || "تعذر بدء الرفع إلى Drive");
  const id = await new Promise<string>((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open("PUT", j.uploadUrl as string);
    x.upload.onprogress = (e) => e.lengthComputable && onProgress((e.loaded / e.total) * 100);
    x.onerror = () => reject(new Error("انقطع الاتصال أثناء الرفع إلى Drive"));
    x.onload = () => {
      try {
        const r = JSON.parse(x.responseText) as { id?: string };
        if (x.status >= 200 && x.status < 300 && r.id) resolve(r.id);
        else reject(new Error("رفض Drive الملف"));
      } catch {
        reject(new Error("ردّ غير متوقع من Drive"));
      }
    };
    x.send(f);
  });
  return `https://drive.google.com/file/d/${id}/view`;
}
