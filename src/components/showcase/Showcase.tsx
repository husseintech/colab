"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Pause, Play, Users, X } from "lucide-react";
import { DOMAIN_ORDER, SITE, type DomainKey } from "@/lib/site";
import { cn, toEmbedUrl, toImageUrl } from "@/lib/utils";
import CoverImage from "@/components/CoverImage";
import Logo from "@/components/Logo";
import RingArms from "@/components/RingArms";
import { DOMAIN_TONE, DomainIcon, SectionIcon } from "@/components/icons";

export type Slide =
  | { kind: "title"; title: string; image: string | null }
  | { kind: "numbers"; items: { value: number; label: string; suffix?: string }[] }
  | { kind: "domain"; domain: DomainKey; title: string; text: string; programs: { key: string; title: string }[]; images: string[] }
  | { kind: "activity"; domain: DomainKey; title: string; text: string; program: string; date: string; participants: number; images: string[]; video: string | null }
  | { kind: "end"; qr: string; url: string };

const BG = "#0a1930"; // royal-950
const AUTO_MS = 9000;
const fmt = (n: number) => n.toLocaleString("ar-EG");
/** نسخة أكبر من صور Drive تناسب شاشة العرض */
const big = (src: string) => toImageUrl(src).replace(/=w1200$/, "=w2000");

function Photos({ images, className }: { images: string[]; className?: string }) {
  const n = images.length;
  if (!n) return null;
  return (
    <div className={cn("grid min-h-0 gap-2 lg:gap-3", n === 1 ? "grid-cols-1" : "grid-cols-3", n > 2 && "grid-rows-2", className)}>
      {images.map((src, i) => (
        <div key={i} className={cn("min-h-0 overflow-hidden rounded-2xl bg-royal-900", n > 1 && i === 0 && "col-span-2 row-span-full")}>
          <CoverImage src={big(src)} eager />
        </div>
      ))}
    </div>
  );
}

function View({ s, onVideo }: { s: Slide; onVideo: (url: string) => void }) {
  const split = "grid h-full min-h-0 grid-rows-[42%_1fr] gap-6 lg:grid-cols-[1fr_1.45fr] lg:grid-rows-1 lg:gap-[4vw]";
  switch (s.kind) {
    case "title":
      return (
        <div className="grid h-full items-center gap-8 lg:grid-cols-[1.15fr_1fr]">
          <div className="order-2 text-center lg:order-1 lg:text-start">
            <h1 className="text-balance font-display text-[clamp(2.2rem,6.2vw,7.5rem)] font-bold leading-[1.25]">{s.title}</h1>
            <p className="mt-[3vh] text-[clamp(1.1rem,1.9vw,2.4rem)] leading-[1.8] text-royal-100">
              مبادرة قيمة التعاون
              <br />
              {SITE.school}
            </p>
            <p className="mt-[2vh] text-[clamp(.9rem,1.2vw,1.5rem)] text-royal-300">{SITE.directorate}، {SITE.year}</p>
          </div>
          <div className="relative order-1 mx-auto aspect-square w-[min(74vw,40vh)] lg:order-2 lg:w-[min(38vw,68vh)]">
            <div className="ring-photo absolute inset-[18.5%] overflow-hidden rounded-full bg-royal-900">{s.image && <CoverImage src={big(s.image)} eager />}</div>
            <RingArms domains={DOMAIN_ORDER} gap={BG} />
          </div>
        </div>
      );
    case "numbers":
      return (
        <div className="flex h-full flex-col justify-center">
          <h2 className="font-display text-[clamp(1.6rem,3vw,3.6rem)] font-semibold">ما أنجزناه حتى اليوم</h2>
          <dl className={cn("mt-[6vh] grid grid-cols-2 gap-x-[4vw] gap-y-[5vh]", s.items.length !== 4 && "lg:grid-cols-3")}>
            {s.items.map((x) => (
              <div key={x.label} className="flex flex-col-reverse justify-end">
                <dt className="mt-1 text-[clamp(.95rem,1.5vw,1.9rem)] leading-normal text-royal-200">{x.label}</dt>
                <dd className="font-display text-[clamp(3rem,8vw,10rem)] font-semibold leading-[1.15]">{fmt(x.value)}{x.suffix}</dd>
              </div>
            ))}
          </dl>
        </div>
      );
    case "domain":
      return (
        <div className={split}>
          <div className="order-2 flex min-h-0 flex-col justify-center lg:order-1">
            <div className="grid h-[clamp(3rem,5.5vw,6.5rem)] w-[clamp(3rem,5.5vw,6.5rem)] place-items-center rounded-full" style={{ background: DOMAIN_TONE[s.domain].hex, color: s.domain === "social" ? BG : "#fff" }}>
              <DomainIcon k={s.domain} className="h-1/2 w-1/2" />
            </div>
            <h2 className="mt-[2.5vh] font-display text-[clamp(1.8rem,4.4vw,5.4rem)] font-bold leading-[1.3]">{s.title}</h2>
            <p className="mt-[1.5vh] text-[clamp(1rem,1.5vw,1.9rem)] leading-[1.8] text-royal-100">{s.text}</p>
            <ul className="mt-[3vh] space-y-[1.4vh] text-[clamp(.95rem,1.35vw,1.7rem)]">
              {s.programs.map((p) => (
                <li key={p.key} className="flex items-center gap-3"><SectionIcon k={p.key} className="h-[1.3em] w-[1.3em] shrink-0 text-royal-300" /> {p.title}</li>
              ))}
            </ul>
          </div>
          <Photos images={s.images} className="order-1 lg:order-2" />
        </div>
      );
    case "activity":
      return (
        <div className={split}>
          <div className="order-2 flex min-h-0 flex-col justify-center lg:order-1">
            <div className="flex items-center gap-3 text-[clamp(.85rem,1.2vw,1.5rem)] text-royal-200">
              <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: DOMAIN_TONE[s.domain].hex, boxShadow: "0 0 0 2px #fff3" }} /> {s.program}
            </div>
            <h2 className="mt-[1.5vh] line-clamp-5 font-display text-[clamp(1.35rem,2.7vw,3.5rem)] font-semibold leading-[1.5]">{s.title}</h2>
            <p className="mt-[2vh] line-clamp-3 text-[clamp(.95rem,1.25vw,1.6rem)] leading-[1.9] text-royal-100 lg:line-clamp-5">{s.text}</p>
            <div className="mt-[2.5vh] flex flex-wrap items-center gap-x-8 gap-y-3 text-[clamp(.9rem,1.2vw,1.5rem)] text-royal-200">
              <span>{s.date}</span>
              {s.participants > 0 && <span className="flex items-center gap-2"><Users className="h-[1.2em] w-[1.2em]" aria-hidden /> {fmt(s.participants)} مشاركاً</span>}
              {s.video && (
                <button type="button" onClick={() => onVideo(s.video!)} className="btn-gold">
                  <Play className="h-5 w-5" aria-hidden /> شاهد الفيديو
                </button>
              )}
            </div>
          </div>
          <Photos images={s.images} className="order-1 lg:order-2" />
        </div>
      );
    case "end":
      return (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <p className="max-w-[80vw] font-naskh text-[clamp(1.6rem,3.6vw,4.6rem)] leading-[1.9]">﴿وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ﴾</p>
          <div className="mt-[4vh] flex flex-wrap items-center justify-center gap-[3vw]">
            <div className="qr-svg h-[clamp(9rem,28vh,20rem)] w-[clamp(9rem,28vh,20rem)] rounded-2xl bg-white p-3" dangerouslySetInnerHTML={{ __html: s.qr }} />
            <div className="lg:text-start">
              <p className="font-display text-[clamp(1.3rem,2.4vw,3rem)] font-semibold leading-normal">امسح الرمز وتصفّح كل الأنشطة</p>
              <p className="mt-2 text-[clamp(1rem,1.5vw,1.9rem)] text-gold-300" dir="ltr">{s.url}</p>
              <p className="mt-[2.5vh] text-[clamp(1rem,1.3vw,1.6rem)] leading-[1.8] text-royal-200">شكراً لزيارتكم<br />{SITE.principalTitle}: {SITE.principal}</p>
            </div>
          </div>
        </div>
      );
  }
}

export default function Showcase({ slides }: { slides: Slide[] }) {
  const n = slides.length;
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(false);
  const [video, setVideo] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);

  const go = useCallback((d: number) => setI((x) => Math.max(0, Math.min(n - 1, x + d))), [n]);
  const full = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen();
    else root.current?.requestFullscreen?.().catch(() => {});
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (video) {
        if (e.key === "Escape") setVideo(null);
        return;
      }
      const onButton = (e.target as HTMLElement)?.closest?.("button,a");
      // العربية: السهم الأيسر للأمام. وأزرار جهاز التقديم ترسل PageDown / PageUp
      if (["ArrowLeft", "ArrowDown", "PageDown"].includes(e.key) || (e.key === " " && !onButton)) go(1);
      else if (["ArrowRight", "ArrowUp", "PageUp"].includes(e.key)) go(-1);
      else if (e.key === "Home") setI(0);
      else if (e.key === "End") setI(n - 1);
      else if (e.code === "KeyF" && !e.ctrlKey && !e.metaKey) full();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, full, n, video]);

  // التشغيل التلقائي يدور باستمرار حتى يُوقف، ويتوقف أثناء الفيديو
  useEffect(() => {
    if (!auto || video) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), AUTO_MS);
    return () => clearTimeout(t);
  }, [auto, i, n, video]);

  // تجهيز صور الشريحتين التاليتين مسبقاً
  useEffect(() => {
    for (const s of slides.slice(i + 1, i + 3))
      if ("images" in s)
        for (const src of s.images) {
          const im = new Image();
          im.referrerPolicy = "no-referrer";
          im.src = big(src);
        }
  }, [i, slides]);

  const e = video ? toEmbedUrl(video) : null;
  const ctl = "grid h-11 w-11 place-items-center rounded-xl text-royal-200 hover:bg-white/10 hover:text-white disabled:opacity-30";

  return (
    <div
      ref={root}
      className="fixed inset-0 flex select-none flex-col overflow-hidden bg-royal-950 text-white"
      onTouchStart={(ev) => { touch.current = ev.touches[0].clientX; }}
      onTouchEnd={(ev) => {
        if (touch.current === null || video) return;
        const dx = ev.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) go(dx > 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      <main key={i} className="showcase-in min-h-0 flex-1 px-5 pt-5 lg:px-[4.5vw] lg:pt-[5vh]" aria-live="polite">
        <View s={slides[i]} onVideo={setVideo} />
      </main>

      <footer className="flex items-center gap-1 px-4 py-3 lg:px-[4.5vw]">
        <Logo className="h-10 w-10" />
        <div className="mx-4 flex flex-1 gap-1">
          {slides.map((s, k) => (
            <button key={k} type="button" onClick={() => setI(k)} aria-label={`الشريحة ${fmt(k + 1)}`} aria-current={k === i ? "step" : undefined} className="group flex h-6 flex-1 items-center">
              <span
                className={cn("h-1 w-full rounded-full transition-opacity group-hover:opacity-100", k === i ? "h-2 opacity-100" : "opacity-40")}
                style={{ background: "domain" in s ? (s.domain === "planning" ? "#5680b1" : s.domain === "achievement" ? "#45a869" : s.domain === "environment" ? "#93a852" : "#d8ab45") : "#fff" }}
              />
            </button>
          ))}
        </div>
        <button type="button" onClick={() => go(-1)} disabled={i === 0} className={ctl} aria-label="السابق"><ChevronRight /></button>
        <button type="button" onClick={() => go(1)} disabled={i === n - 1} className={ctl} aria-label="التالي"><ChevronLeft /></button>
        <button type="button" onClick={() => setAuto((a) => !a)} aria-pressed={auto} className={cn(ctl, "hidden sm:grid", auto && "bg-white/10 text-gold-300")} aria-label={auto ? "إيقاف التشغيل التلقائي" : "تشغيل تلقائي"} title={auto ? "إيقاف التشغيل التلقائي" : "تشغيل تلقائي"}>{auto ? <Pause /> : <Play />}</button>
        <button type="button" onClick={full} className={cn(ctl, "hidden sm:grid")} aria-label="ملء الشاشة" title="ملء الشاشة (F)"><Expand className="h-5 w-5" /></button>
        <Link href="/" className={ctl} aria-label="خروج من العرض" title="خروج من العرض"><X /></Link>
      </footer>

      {e && (
        <div className="absolute inset-0 z-10 flex flex-col bg-black" role="dialog" aria-label="فيديو النشاط">
          <button type="button" autoFocus onClick={() => setVideo(null)} className="btn-gold m-3 self-start">
            <X className="h-5 w-5" aria-hidden /> العودة إلى العرض
          </button>
          {e.type === "iframe" ? (
            <iframe src={`${e.src}${e.src.includes("youtube") ? "?autoplay=1&rel=0" : ""}`} title="فيديو النشاط" className="min-h-0 flex-1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
          ) : (
            <video src={e.src} controls autoPlay className="min-h-0 flex-1" />
          )}
        </div>
      )}
    </div>
  );
}
