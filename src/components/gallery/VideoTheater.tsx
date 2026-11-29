"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { cn, toEmbedUrl, toImageUrl, videoThumb } from "@/lib/utils";

export type TheaterVideo = { src: string; title: string; subtitle?: string; cover?: string; href?: string };

function Thumb({ v, className }: { v: TheaterVideo; className?: string }) {
  const t = videoThumb(v.src) || (v.cover ? toImageUrl(v.cover) : "");
  const direct = toEmbedUrl(v.src).type === "video";
  if (!t && direct)
    return <video src={`${v.src}#t=1`} preload="metadata" muted playsInline className={cn("bg-black object-cover", className)} />;
  if (!t) return <div className={cn("grid place-items-center bg-gradient-to-br from-royal-700 to-royal-950 text-2xl", className)}>🎬</div>;
  return (
    <img
      src={t}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      className={cn("object-cover", className)}
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = "/brand/logo-256.webp";
        e.currentTarget.className = cn("bg-royal-900 object-contain p-2", className);
      }}
    />
  );
}

/** مسرح الفيديو: مشغل كبير + قائمة تشغيل؛ ينتقل تلقائياً للفيديو التالي عند انتهاء الفيديوهات المرفوعة */
export default function VideoTheater({ videos, heading }: { videos: TheaterVideo[]; heading?: string }) {
  const [i, setI] = useState(0);
  if (!videos.length) return null;
  const cur = videos[Math.min(i, videos.length - 1)];
  const e = toEmbedUrl(cur.src);
  const go = (n: number) => setI((n + videos.length) % videos.length);

  return (
    <div className="overflow-hidden rounded-3xl bg-royal-950 text-white shadow-xl ring-1 ring-royal-900">
      <div className="grid lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="relative aspect-video w-full bg-black">
            {e.type === "iframe" ? (
              <iframe
                key={cur.src}
                src={e.src}
                title={cur.title}
                className="absolute inset-0 h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video key={cur.src} src={e.src} controls autoPlay={i > 0} playsInline onEnded={() => i < videos.length - 1 && go(i + 1)} className="absolute inset-0 h-full w-full" />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <div className="text-xs font-bold text-gold-300">
                {heading ? `${heading} · ` : ""}الفيديو {(i + 1).toLocaleString("ar-EG")} من {videos.length.toLocaleString("ar-EG")}
              </div>
              <div className="truncate font-display text-lg font-extrabold">{cur.title}</div>
              {cur.subtitle && <div className="text-sm text-royal-200">{cur.subtitle}</div>}
            </div>
            <div className="flex gap-2">
              {videos.length > 1 && (
                <>
                  <button onClick={() => go(i - 1)} className="rounded-xl px-3 py-2 text-sm font-bold ring-1 ring-white/25 hover:bg-white/10">
                    → السابق
                  </button>
                  <button onClick={() => go(i + 1)} className="rounded-xl bg-gold-400 px-3 py-2 text-sm font-bold text-royal-950 hover:bg-gold-300">
                    التالي ←
                  </button>
                </>
              )}
              {cur.href && (
                <a href={cur.href} className="rounded-xl px-3 py-2 text-sm font-bold ring-1 ring-white/25 hover:bg-white/10">
                  📁 ألبوم النشاط
                </a>
              )}
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 lg:border-r lg:border-t-0">
          <div className="border-b border-white/10 px-4 py-3 text-sm font-bold text-royal-200">
            📋 قائمة التشغيل ({videos.length.toLocaleString("ar-EG")})
          </div>
          <ul className="max-h-[420px] overflow-y-auto lg:max-h-[calc(100%-46px)]">
            {videos.map((v, k) => (
              <li key={k}>
                <button
                  onClick={() => setI(k)}
                  className={cn("flex w-full items-center gap-3 p-3 text-right transition hover:bg-white/5", k === i && "bg-white/10")}
                >
                  <span className="w-5 shrink-0 text-center text-xs text-royal-300">{k === i ? "▶" : (k + 1).toLocaleString("ar-EG")}</span>
                  <Thumb v={v} className="aspect-video w-28 shrink-0 rounded-lg" />
                  <span className="min-w-0">
                    <span className={cn("line-clamp-2 text-sm font-bold leading-5", k === i && "text-gold-300")}>{v.title}</span>
                    {v.subtitle && <span className="mt-0.5 block truncate text-xs text-royal-300">{v.subtitle}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export { Thumb as VideoThumb };
