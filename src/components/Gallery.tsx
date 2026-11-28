"use client";

import { useState } from "react";
import { toImageUrl } from "@/lib/utils";

/** معرض صور مع عارض مكبّر */
export default function Gallery({ images, title }: { images: string[]; title: string }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!images.length) return null;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {images.map((src, i) => (
          <button
            key={i}
            onClick={() => setOpen(i)}
            className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={toImageUrl(src)}
              alt={`${title} - صورة ${i + 1}`}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              loading="lazy"
              referrerPolicy="no-referrer"
            />
          </button>
        ))}
      </div>
      {open !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4" onClick={() => setOpen(null)}>
          <button className="absolute left-4 top-4 text-3xl text-white" aria-label="إغلاق">
            ×
          </button>
          {images.length > 1 && (
            <>
              <button
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/15 px-4 py-2 text-2xl text-white"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen((open - 1 + images.length) % images.length);
                }}
                aria-label="السابق"
              >
                ›
              </button>
              <button
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/15 px-4 py-2 text-2xl text-white"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen((open + 1) % images.length);
                }}
                aria-label="التالي"
              >
                ‹
              </button>
            </>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={toImageUrl(images[open])}
            alt={title}
            className="max-h-[88vh] max-w-full rounded-lg object-contain"
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
