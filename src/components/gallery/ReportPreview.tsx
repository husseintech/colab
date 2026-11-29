"use client";

import { useEffect, useRef, useState } from "react";

/** معاينة مصغّرة حيّة لصفحة التقرير الرسمي A4 */
export default function ReportPreview({ id, title }: { id: number; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 794));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <a href={`/report/activity/${id}`} target="_blank" className="group block" title="فتح التقرير الرسمي">
      <div ref={box} className="relative overflow-hidden rounded-xl bg-white shadow-lg ring-1 ring-slate-200 transition group-hover:shadow-2xl" style={{ height: 1123 * scale }}>
        <iframe
          src={`/report/activity/${id}?embed=1`}
          title={`التقرير الرسمي: ${title}`}
          loading="lazy"
          tabIndex={-1}
          className="pointer-events-none absolute right-0 top-0 origin-top-right border-0"
          style={{ width: 794, height: 1123, transform: `scale(${scale})` }}
        />
        <span className="absolute inset-0 grid place-items-center bg-royal-950/0 opacity-0 transition group-hover:bg-royal-950/40 group-hover:opacity-100">
          <span className="rounded-xl bg-gold-400 px-4 py-2 font-bold text-royal-950">🔍 فتح التقرير</span>
        </span>
      </div>
    </a>
  );
}
