"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { cn, toImageUrl } from "@/lib/utils";

/** شبكة صور الألبوم + عارض بملء الشاشة مع شريط مصغرات وتنقل بالأسهم */
export default function PhotoAlbum({ images, title }: { images: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const n = images.length;
  const go = (d: number) => setOpen((o) => (o === null ? o : (o + d + n) % n));

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowLeft") go(1);
      if (e.key === "ArrowRight") go(-1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!n) return null;
  return (
    <>
      <div className="grid auto-rows-[150px] grid-cols-2 gap-3 sm:grid-cols-3 md:auto-rows-[190px] lg:grid-cols-4">
        {images.map((src, i) => (
          <button
            key={i}
            onClick={() => setOpen(i)}
            className={cn(
              "group relative overflow-hidden rounded-2xl bg-slate-200 ring-1 ring-slate-200",
              i === 0 && "col-span-2 row-span-2",
            )}
          >
            <img src={toImageUrl(src)} alt={`${title} - صورة ${i + 1}`} loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
            <span className="absolute inset-0 grid place-items-center bg-black/0 text-3xl text-white opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100">🔍</span>
          </button>
        ))}
      </div>

      {open !== null && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-black/95 text-white">
          <div className="flex items-center justify-between p-4">
            <div className="min-w-0">
              <div className="truncate font-bold">{title}</div>
              <div className="text-sm text-white/60">
                {(open + 1).toLocaleString("ar-EG")} / {n.toLocaleString("ar-EG")}
              </div>
            </div>
            <div className="flex gap-2">
              <a href={toImageUrl(images[open])} target="_blank" rel="noreferrer" className="rounded-lg px-3 py-1.5 text-sm ring-1 ring-white/30 hover:bg-white/10">
                ⬇️ الأصل
              </a>
              <button onClick={() => setOpen(null)} className="rounded-lg px-3 text-2xl hover:bg-white/10" aria-label="إغلاق">
                ×
              </button>
            </div>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-14" onClick={() => setOpen(null)}>
            {n > 1 && (
              <>
                <button onClick={(e) => (e.stopPropagation(), go(-1))} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/15 px-4 py-2 text-3xl hover:bg-white/25" aria-label="السابق">
                  ›
                </button>
                <button onClick={(e) => (e.stopPropagation(), go(1))} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/15 px-4 py-2 text-3xl hover:bg-white/25" aria-label="التالي">
                  ‹
                </button>
              </>
            )}
            <img src={toImageUrl(images[open])} alt={title} referrerPolicy="no-referrer" onClick={(e) => e.stopPropagation()} className="max-h-full max-w-full rounded-lg object-contain" />
          </div>
          {n > 1 && (
            <div className="flex justify-center gap-2 overflow-x-auto p-3">
              {images.map((s, i) => (
                <button key={i} onClick={() => setOpen(i)} className={cn("h-14 w-20 shrink-0 overflow-hidden rounded-lg ring-2 transition", i === open ? "ring-gold-400" : "opacity-50 ring-transparent hover:opacity-100")}>
                  <img src={toImageUrl(s)} alt="" loading="lazy" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
