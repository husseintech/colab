/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";

const WIDTH = 182; // عرض مساحة المحتوى في صفحة A4 (مم)
const GAP = 2;
const MAX_H = 76; // أقصى ارتفاع للصف (مم)
const MIN_H = 42; // إن صغر الصف عن هذا الحد تُقسم الصور على صفين

/**
 * صور التقرير كاملة دون أي قصّ: تُصغَّر كل صورة بنسبتها الأصلية،
 * وتتساوى ارتفاعات صور الصف الواحد ليبقى الترتيب منظماً.
 */
export default function PhotoRows({ images: items }: { images: { src: string; raw: string }[] }) {
  const [ratios, setRatios] = useState<Record<string, number>>({});
  // إن فشل تحميل الصورة المضغوطة نعود إلى رابطها الأصلي بدل ترك مربع فارغ
  const [fallback, setFallback] = useState<Record<string, boolean>>({});
  // صورة فشل رابطها الأصلي أيضاً: تُحذف من الصفحة بدل ترك مربع فارغ بأيقونة مكسورة
  const [dead, setDead] = useState<Record<string, boolean>>({});
  const images = items.filter((i) => !dead[i.src]).map((i) => (fallback[i.src] ? i.raw : i.src));

  const fail = (shown: string) => {
    const orig = items.find((i) => (fallback[i.src] ? i.raw : i.src) === shown);
    if (!orig) return;
    if (!fallback[orig.src] && orig.raw !== orig.src) setFallback((p) => ({ ...p, [orig.src]: true }));
    else setDead((p) => ({ ...p, [orig.src]: true }));
  };

  const measure = (img: HTMLImageElement | null) => {
    if (!img?.complete) return;
    const key = img.getAttribute("src")!;
    // الخطأ قد يقع قبل ربط React بالصورة (صفحة مُصيَّرة على الخادم) فلا يصلنا onError، لذا نفحصه هنا أيضاً
    if (!img.naturalHeight) return fail(key);
    const r = img.naturalWidth / img.naturalHeight;
    setRatios((p) => (p[key] === r ? p : { ...p, [key]: r }));
  };

  const ratio = (src: string) => ratios[src] ?? 3 / 4;
  const rowHeight = (row: string[]) => (WIDTH - GAP * (row.length - 1)) / row.reduce((s, src) => s + ratio(src), 0);

  if (!images.length) return null;

  const half = Math.ceil(images.length / 2);
  const rows = images.length > 1 && rowHeight(images) < MIN_H ? [images.slice(0, half), images.slice(half)] : [images];
  const maxH = rows.length > 1 ? 52 : MAX_H;

  return (
    <div className="flex flex-col" style={{ gap: `${GAP}mm` }}>
      {rows.map((row, k) => {
        // هامش صغير حتى لا يدفع التقريب آخر صورة خارج الصف
        const h = Math.min(rowHeight(row), maxH) - 0.1;
        return (
          <div key={k} className="flex justify-center" style={{ gap: `${GAP}mm` }}>
            {row.map((src) => (
              <img
                key={src}
                ref={measure}
                onLoad={(e) => measure(e.currentTarget)}
                onError={() => fail(src)}
                src={src}
                alt=""
                className="rounded-lg object-contain ring-1 ring-slate-200"
                style={{ width: `${h * ratio(src)}mm`, height: `${h}mm` }}
                referrerPolicy="no-referrer"
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
