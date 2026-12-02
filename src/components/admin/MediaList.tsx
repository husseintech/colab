"use client";

import VideoEmbed from "@/components/VideoEmbed";
import { lines, toImageUrl } from "@/lib/utils";

/** معاينة الصور/الفيديوهات المضافة للنشاط مع زر حذف لكل ملف */
export default function MediaList({ kind, value, onChange }: { kind: "image" | "video"; value: string; onChange: (v: string) => void }) {
  const urls = lines(value);
  if (!urls.length) return null;
  const noun = kind === "image" ? "الصورة" : "الفيديو";

  function remove(index: number) {
    if (!confirm(`حذف ${noun}؟ يصبح الحذف نهائياً بعد الضغط على «حفظ».`)) return;
    onChange(urls.filter((_, i) => i !== index).join("\n"));
  }

  return (
    <div className={`mb-2 grid gap-3 ${kind === "image" ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4" : "sm:grid-cols-2"}`}>
      {urls.map((url, i) => (
        <div key={`${url}-${i}`} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2">
          {kind === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={toImageUrl(url)} alt={`صورة ${i + 1}`} className="h-28 w-full rounded-lg object-cover" />
          ) : (
            <VideoEmbed url={url} title={`فيديو ${i + 1}`} />
          )}
          <button type="button" onClick={() => remove(i)} className="mt-2 w-full rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100">
            🗑 حذف {noun}
          </button>
        </div>
      ))}
    </div>
  );
}
