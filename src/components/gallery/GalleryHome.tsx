"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FileText, Images, Play } from "lucide-react";
import CoverImage from "@/components/CoverImage";
import { SectionIcon } from "@/components/icons";
import { cn, formatDate, toImageUrl, videoThumb } from "@/lib/utils";
import { DOC_KINDS, DOC_TYPE_ICON, docType, formatBytes } from "@/lib/documents";
import type { Album, GalleryDoc } from "@/lib/gallery";
import VideoTheater from "./VideoTheater";

type Tab = "albums" | "videos" | "docs";
type Domain = { key: string; title: string; icon: string };

const fmt = (n: number) => n.toLocaleString("ar-EG");

function cover(a: Album) {
  if (a.images[0]) return toImageUrl(a.images[0]);
  for (const v of a.videos) {
    const t = videoThumb(v);
    if (t) return t;
  }
  return "";
}

function AlbumCard({ a }: { a: Album }) {
  const c = cover(a);
  return (
    <article className="flex flex-col">
      <Link href={`/gallery/${a.id}`} className="group block">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-royal-50">
          {c ? (
            <CoverImage src={c} alt="" />
          ) : (
            <div className="grid h-full place-items-center text-royal-300"><SectionIcon k={a.section} className="h-14 w-14" /></div>
          )}
          <div className="absolute bottom-3 left-3 flex gap-1.5">
            {a.images.length > 0 && <span className="chip bg-royal-950/80 text-white"><Images className="h-3.5 w-3.5" aria-label="صور" /> {fmt(a.images.length)}</span>}
            {a.videos.length > 0 && <span className="chip bg-royal-950/80 text-white"><Play className="h-3.5 w-3.5" aria-label="فيديو" /> {fmt(a.videos.length)}</span>}
          </div>
        </div>
        <h3 className="mt-3.5 font-display font-medium leading-7 text-royal-900 decoration-gold-400 decoration-2 underline-offset-[6px] group-hover:underline">{a.title}</h3>
      </Link>
      <div className="mt-2 flex items-center justify-between gap-3 text-sm text-slate-500">
        <span>{formatDate(a.date)}</span>
        <a href={`/report/activity/${a.id}`} target="_blank" className="flex items-center gap-1.5 font-medium text-royal-700 hover:underline">
          <FileText className="h-4 w-4" aria-hidden /> التقرير
        </a>
      </div>
    </article>
  );
}

export default function GalleryHome({ albums, docs, domains }: { albums: Album[]; docs: GalleryDoc[]; domains: Domain[] }) {
  const [tab, setTab] = useState<Tab>("albums");
  const [domain, setDomain] = useState("");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    const s = q.trim();
    return albums.filter((a) => (!domain || a.domain === domain) && (!s || a.title.includes(s) || a.sectionTitle.includes(s) || a.description.includes(s)));
  }, [albums, domain, q]);

  // تجميع حسب البرنامج (الموضوع)
  const groups = useMemo(() => {
    const m = new Map<string, { key: string; title: string; icon: string; num: number; albums: Album[] }>();
    for (const a of filtered) {
      if (!m.has(a.section)) m.set(a.section, { key: a.section, title: a.sectionTitle, icon: a.sectionIcon, num: a.sectionNum, albums: [] });
      m.get(a.section)!.albums.push(a);
    }
    return [...m.values()].sort((x, y) => x.num - y.num);
  }, [filtered]);

  const videoTopics = groups
    .map((g) => ({
      ...g,
      videos: g.albums.flatMap((a) =>
        a.videos.map((src, i) => ({
          src,
          title: a.videos.length > 1 ? `${a.title} (${fmt(i + 1)})` : a.title,
          subtitle: formatDate(a.date),
          cover: a.images[0],
          href: `/gallery/${a.id}`,
        })),
      ),
    }))
    .filter((g) => g.videos.length);
  const [topic, setTopic] = useState("");
  const curTopic = videoTopics.find((t) => t.key === topic) ?? videoTopics[0];

  const shownDocs = useMemo(() => {
    const s = q.trim();
    return docs.filter((d) => !s || d.title.includes(s) || d.activityTitle.includes(s));
  }, [docs, q]);

  const totalVideos = albums.reduce((n, a) => n + a.videos.length, 0);
  const tabs: { k: Tab; l: string; n: number }[] = [
    { k: "albums", l: "ألبومات الأنشطة", n: albums.length },
    { k: "videos", l: "مكتبة الفيديو", n: totalVideos },
    { k: "docs", l: "الوثائق", n: docs.length },
  ];

  return (
    <div>
      {/* شريط التنقل */}
      <div className="z-30 -mx-4 lg:sticky lg:top-[72px] mb-10 border-b border-royal-100 bg-white px-4 py-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {tabs.map((t) => (
              <button
                key={t.k}
                onClick={() => setTab(t.k)}
                className={cn("rounded-xl px-4 py-2.5 text-sm font-bold transition", tab === t.k ? "bg-royal-800 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-royal-50")}
              >
                {t.l} <span className="opacity-70">({fmt(t.n)})</span>
              </button>
            ))}
          </div>
          <input className="input lg:w-72" placeholder="ابحث عن نشاط…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {tab !== "docs" && (
          <div className="mt-3 flex flex-wrap gap-2">
            <button onClick={() => setDomain("")} className={cn("chip px-3 py-1.5", !domain ? "bg-royal-100 text-royal-900" : "bg-white text-slate-600 ring-1 ring-slate-200")}>
              كل المجالات
            </button>
            {domains.map((d) => (
              <button
                key={d.key}
                onClick={() => setDomain(d.key)}
                className={cn("chip px-3 py-1.5", domain === d.key ? "bg-royal-100 text-royal-900" : "bg-white text-slate-600 ring-1 ring-slate-200")}
              >
                {d.title}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === "albums" &&
        (groups.length ? (
          <div className="space-y-16">
            {groups.map((g) => (
              <section key={g.key}>
                <div className="mb-4 flex items-end justify-between gap-3 border-b border-royal-100 pb-3">
                  <h2 className="font-display text-2xl font-semibold text-royal-900">
                    {g.title}
                  </h2>
                  <span className="chip bg-royal-50 text-royal-700">{fmt(g.albums.length)} ألبوم</span>
                </div>
                <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {g.albums.map((a) => (
                    <AlbumCard key={a.id} a={a} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <p className="card p-12 text-center text-slate-500">لا توجد ألبومات مطابقة بعد. تُنشأ الألبومات تلقائياً من الأنشطة الموثقة.</p>
        ))}

      {tab === "videos" &&
        (videoTopics.length && curTopic ? (
          <div className="grid gap-6 lg:grid-cols-4">
            <aside className="card h-fit p-3 lg:sticky lg:top-[190px]">
              <div className="px-2 pb-2 text-sm font-bold text-slate-500">المواضيع</div>
              {videoTopics.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTopic(t.key)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-right text-sm font-bold transition",
                    curTopic.key === t.key ? "bg-royal-800 text-white" : "text-slate-700 hover:bg-royal-50",
                  )}
                >
                  <span>
                    {t.title}
                  </span>
                  <span className={cn("chip", curTopic.key === t.key ? "bg-white/20" : "bg-slate-100")}>{fmt(t.videos.length)}</span>
                </button>
              ))}
            </aside>
            <div className="lg:col-span-3">
              <h2 className="mb-4 font-display text-2xl font-semibold text-royal-900">
                {curTopic.title}
              </h2>
              <VideoTheater key={curTopic.key} videos={curTopic.videos} heading={curTopic.title} />
            </div>
          </div>
        ) : (
          <p className="card p-12 text-center text-slate-500">لا توجد فيديوهات بعد.</p>
        ))}

      {tab === "docs" &&
        (shownDocs.length ? (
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
                        <Link href={`/gallery/${d.activityId}`} className="mt-1 block text-xs text-royal-600 hover:underline">
                          ألبوم: {d.activityTitle}
                        </Link>
                      )}
                    </div>
                  </div>
                  {d.description && <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{d.description}</p>}
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <span className="text-xs text-slate-400">{formatBytes(d.sizeBytes)}</span>
                    <a href={d.url} target="_blank" rel="noreferrer" className="btn-ghost px-4 py-1.5 text-sm">
                      فتح الملف
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="card p-12 text-center text-slate-500">لا توجد وثائق منشورة بعد.</p>
        ))}
    </div>
  );
}
