"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { cn, formatDate, toEmbedUrl, toImageUrl } from "@/lib/utils";
import { DOC_KINDS, DOC_TYPE_ICON, docType, formatBytes } from "@/lib/documents";
import VideoEmbed from "./VideoEmbed";

export type MediaItem = {
  key: string;
  kind: "image" | "video";
  src: string;
  activityId: number;
  activityTitle: string;
  section: string;
  sectionTitle: string;
  domain: string;
  date: string | null;
  cover: string;
};

export type PublicDoc = {
  id: number;
  title: string;
  description: string;
  kind: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  activityId: number | null;
  activityTitle: string;
};

type Tab = "all" | "image" | "video" | "docs";

function videoThumb(it: MediaItem) {
  const yt = it.src.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg`;
  return it.cover ? toImageUrl(it.cover) : "";
}

export default function MediaGallery({
  items,
  docs,
  domains,
}: {
  items: MediaItem[];
  docs: PublicDoc[];
  domains: { key: string; title: string; icon: string }[];
}) {
  const [tab, setTab] = useState<Tab>("all");
  const [domain, setDomain] = useState("");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  const shown = useMemo(() => {
    const s = q.trim();
    return items.filter(
      (i) =>
        (tab === "all" || i.kind === tab) &&
        (!domain || i.domain === domain) &&
        (!s || i.activityTitle.includes(s) || i.sectionTitle.includes(s)),
    );
  }, [items, tab, domain, q]);

  const shownDocs = useMemo(() => {
    const s = q.trim();
    return docs.filter((d) => !s || d.title.includes(s) || d.activityTitle.includes(s));
  }, [docs, q]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowLeft") setOpen((o) => (o === null ? o : (o + 1) % shown.length));
      if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o - 1 + shown.length) % shown.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, shown.length]);

  const counts = {
    all: items.length,
    image: items.filter((i) => i.kind === "image").length,
    video: items.filter((i) => i.kind === "video").length,
    docs: docs.length,
  };
  const tabs: { k: Tab; l: string }[] = [
    { k: "all", l: "🎞️ الكل" },
    { k: "image", l: "🖼️ الصور" },
    { k: "video", l: "🎬 الفيديوهات" },
    { k: "docs", l: "📑 الوثائق والتقارير" },
  ];
  const cur = open !== null ? shown[open] : null;

  return (
    <div>
      {/* أدوات التصفية */}
      <div className="card mb-6 flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.k}
              onClick={() => setTab(t.k)}
              className={cn(
                "rounded-xl px-4 py-2 text-sm font-bold transition",
                tab === t.k ? "bg-royal-700 text-white shadow" : "bg-slate-100 text-slate-700 hover:bg-royal-50",
              )}
            >
              {t.l} <span className="opacity-70">({counts[t.k].toLocaleString("ar-EG")})</span>
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          {tab !== "docs" && (
            <select className="input sm:w-56" value={domain} onChange={(e) => setDomain(e.target.value)}>
              <option value="">كل المجالات</option>
              {domains.map((d) => (
                <option key={d.key} value={d.key}>
                  {d.icon} {d.title}
                </option>
              ))}
            </select>
          )}
          <input className="input sm:w-64" placeholder="ابحث باسم النشاط أو البرنامج…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>

      {tab === "docs" ? (
        shownDocs.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shownDocs.map((d) => {
              const t = docType(d.mimeType, d.url);
              return (
                <div key={d.id} className="card flex flex-col p-5">
                  <div className="flex items-start gap-3">
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-royal-50 text-2xl">{DOC_TYPE_ICON[t]}</div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-emerald-700">{DOC_KINDS[d.kind]?.label ?? "ملف"}</div>
                      <h3 className="font-display font-extrabold leading-snug text-royal-900">{d.title}</h3>
                      {d.activityTitle && (
                        <Link href={`/activities/${d.activityId}`} className="mt-1 block text-xs text-royal-600 hover:underline">
                          ضمن: {d.activityTitle}
                        </Link>
                      )}
                    </div>
                  </div>
                  {d.description && <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{d.description}</p>}
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <span className="text-xs text-slate-400">{formatBytes(d.sizeBytes)}</span>
                    <a href={d.url} target="_blank" rel="noreferrer" className="btn-ghost px-4 py-1.5 text-sm">
                      فتح الملف ↗
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="card p-10 text-center text-slate-500">لا توجد وثائق منشورة بعد.</p>
        )
      ) : shown.length ? (
        <div className="columns-2 gap-3 md:columns-3 lg:columns-4">
          {shown.map((it, i) => {
            const thumb = it.kind === "image" ? toImageUrl(it.src) : videoThumb(it);
            const direct = it.kind === "video" && toEmbedUrl(it.src).type === "video";
            return (
              <button
                key={it.key}
                onClick={() => setOpen(i)}
                className="group relative mb-3 block w-full break-inside-avoid overflow-hidden rounded-xl bg-slate-200 text-right ring-1 ring-slate-200"
              >
                {direct && !thumb ? (
                  <video src={`${it.src}#t=0.5`} preload="metadata" muted playsInline className="aspect-video w-full object-cover" />
                ) : thumb ? (
                  <img
                    src={thumb}
                    alt={it.activityTitle}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const el = e.currentTarget;
                      el.onerror = null;
                      el.src = "/brand/logo-256.webp";
                      el.className = "aspect-video w-full bg-royal-900 object-contain p-6";
                    }}
                    className={cn("w-full object-cover transition duration-500 group-hover:scale-105", it.kind === "video" && "aspect-video")}
                  />
                ) : (
                  <div className="grid aspect-video w-full place-items-center bg-gradient-to-br from-royal-700 to-royal-900 text-5xl">🎬</div>
                )}
                {it.kind === "video" && (
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="grid h-14 w-14 place-items-center rounded-full bg-black/60 text-2xl text-white ring-2 ring-white/70 transition group-hover:scale-110">▶</span>
                  </span>
                )}
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-8 text-xs font-bold text-white opacity-0 transition group-hover:opacity-100">
                  {it.activityTitle}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <p className="card p-10 text-center text-slate-500">لا توجد عناصر مطابقة.</p>
      )}

      {/* العارض المكبّر */}
      {cur && open !== null && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/95" onClick={() => setOpen(null)}>
          <div className="flex items-center justify-between p-4 text-white">
            <span className="text-sm text-white/70">
              {(open + 1).toLocaleString("ar-EG")} / {shown.length.toLocaleString("ar-EG")}
            </span>
            <button className="text-3xl" aria-label="إغلاق">×</button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4" onClick={(e) => e.stopPropagation()}>
            {shown.length > 1 && (
              <>
                <button
                  className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/15 px-4 py-2 text-2xl text-white"
                  onClick={() => setOpen((open - 1 + shown.length) % shown.length)}
                  aria-label="السابق"
                >
                  ›
                </button>
                <button
                  className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/15 px-4 py-2 text-2xl text-white"
                  onClick={() => setOpen((open + 1) % shown.length)}
                  aria-label="التالي"
                >
                  ‹
                </button>
              </>
            )}
            {cur.kind === "image" ? (
              <img src={toImageUrl(cur.src)} alt={cur.activityTitle} className="max-h-full max-w-full rounded-lg object-contain" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-full max-w-4xl">
                <VideoEmbed key={cur.key} url={cur.src} title={cur.activityTitle} />
              </div>
            )}
          </div>
          <div className="p-4 text-center text-white" onClick={(e) => e.stopPropagation()}>
            <div className="font-display text-lg font-extrabold">{cur.activityTitle}</div>
            <div className="mt-1 text-sm text-white/70">
              {cur.sectionTitle} · {formatDate(cur.date)}
            </div>
            <div className="mt-3 flex justify-center gap-2">
              <Link href={`/activities/${cur.activityId}`} className="btn-gold px-4 py-1.5 text-sm">تفاصيل النشاط</Link>
              <a href={`/report/activity/${cur.activityId}`} target="_blank" className="btn-ghost px-4 py-1.5 text-sm">🖨️ التقرير</a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
