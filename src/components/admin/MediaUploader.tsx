"use client";

import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { fileContentType } from "@/lib/content-type";

/** رفع صورة مباشرة من المتصفح إلى Google Drive؛ يعيد رابط Drive. null = الحساب غير مربوط بعد */
async function uploadToDrive(f: File, onProgress: (pct: number) => void): Promise<string | null> {
  const s = await fetch("/api/admin/drive/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: f.name, type: fileContentType(f), size: f.size }),
  });
  const j = (await s.json().catch(() => ({}))) as { uploadUrl?: string; error?: string };
  if (s.status === 409) return null;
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

/** رفع الصور إلى Google Drive (وإلى مخزن Vercel مؤقتاً إن لم يُربط Drive)؛ الفيديو بلصق رابط يوتيوب */
export default function MediaUploader({ kind, onUploaded }: { kind: "image" | "video"; onUploaded: (urls: string[]) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<{ busy: boolean; text: string; err: string }>({ busy: false, text: "", err: "" });
  const accept = kind === "image" ? "image/jpeg,image/png,image/webp,image/gif" : "video/mp4,video/webm,video/quicktime";

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (ref.current) ref.current.value = "";
    if (!files.length) return;
    setState({ busy: true, text: "", err: "" });
    const urls: string[] = [];
    try {
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        const progress = (percentage: number) =>
          setState((s) => ({ ...s, text: `جارٍ رفع ${i + 1}/${files.length}: ${Math.round(percentage)}%` }));
        if (kind === "image") {
          const drive = await uploadToDrive(f, progress);
          if (drive) {
            urls.push(drive);
            continue;
          }
        }
        const safe = f.name.replace(/[^\w.\-]+/g, "_") || `${kind}`;
        const blob = await upload(`${kind}s/${safe}`, f, {
          access: "public",
          contentType: fileContentType(f),
          handleUploadUrl: "/api/admin/upload",
          multipart: f.size > 20 * 1024 * 1024,
          onUploadProgress: ({ percentage }) =>
            setState((s) => ({ ...s, text: `جارٍ رفع ${i + 1}/${files.length}: ${Math.round(percentage)}%` })),
        });
        urls.push(blob.url);
      }
      onUploaded(urls);
      setState({ busy: false, text: `✓ تم رفع ${urls.length} ملف`, err: "" });
    } catch (err) {
      if (urls.length) onUploaded(urls);
      setState({ busy: false, text: "", err: (err as Error).message || "فشل الرفع" });
    }
  }

  if (kind === "video")
    return (
      <div className="mb-2 rounded-xl bg-amber-50 p-3 text-sm font-semibold leading-7 text-amber-900">
        🎬 للفيديو: ارفعه في YouTube Studio ثم الصق رابطه في الحقل أدناه (سطر لكل فيديو).
      </div>
    );

  return (
    <div className="mb-2 flex flex-wrap items-center gap-3">
      <label className={`btn-emerald cursor-pointer ${state.busy ? "pointer-events-none opacity-60" : ""}`}>
        {kind === "image" ? "📷 رفع صور من الجهاز" : "🎬 رفع فيديو من الجهاز"}
        <input ref={ref} type="file" multiple={kind === "image"} accept={accept} className="hidden" onChange={onPick} />
      </label>
      {state.text && <span className="text-sm font-semibold text-emerald-700">{state.text}</span>}
      {state.err && <span className="text-sm font-semibold text-rose-700">{state.err}</span>}
    </div>
  );
}
