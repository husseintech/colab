"use client";

import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";

/** زر رفع صور/فيديو مباشرة؛ يعيد الروابط الجديدة عبر onUploaded */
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
        const safe = f.name.replace(/[^\w.\-]+/g, "_") || `${kind}`;
        const blob = await upload(`${kind}s/${safe}`, f, {
          access: "public",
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
