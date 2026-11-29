"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";

type W = Window & { __printPending?: number };
function bump(d: number) {
  const w = window as W;
  w.__printPending = Math.max(0, (w.__printPending ?? 0) + d);
  window.dispatchEvent(new Event("print-pending"));
}

/**
 * يحوّل ملف PDF (مثل ملف الخطة) إلى صفحات A4 داخل المجلة.
 * الصفحات الأفقية تُدار لتملأ الصفحة العمودية بأكبر حجم مقروء.
 */
export default function PdfPages({ src, title, label }: { src: string; title: string; label?: string }) {
  const [pages, setPages] = useState<string[]>([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    let cancelled = false;
    bump(1);
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
        const doc = await pdfjs.getDocument({
          url: src,
          standardFontDataUrl: "/pdfjs/standard_fonts/",
          cMapUrl: "/pdfjs/cmaps/",
          wasmUrl: "/pdfjs/wasm/",
        }).promise;
        const out: string[] = [];
        for (let n = 1; n <= doc.numPages; n++) {
          const page = await doc.getPage(n);
          const base = page.getViewport({ scale: 1 });
          const landscape = base.width > base.height;
          // ~170 نقطة في البوصة على صفحة A4: دقة طباعة جيدة بحجم معقول
          const target = 1400;
          const scale = target / (landscape ? base.height : base.width);
          const vp = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(vp.width);
          canvas.height = Math.ceil(vp.height);
          await page.render({ canvas, viewport: vp }).promise;
          let finalCanvas = canvas;
          if (landscape) {
            const r = document.createElement("canvas");
            r.width = canvas.height;
            r.height = canvas.width;
            const ctx = r.getContext("2d")!;
            ctx.translate(r.width / 2, r.height / 2);
            ctx.rotate(Math.PI / 2);
            ctx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);
            finalCanvas = r;
          }
          out.push(finalCanvas.toDataURL("image/jpeg", 0.85));
          if (cancelled) return;
          setPages([...out]);
        }
        await doc.loadingTask.destroy();
      } catch (e) {
        if (!cancelled) setErr((e as Error).message || "تعذر قراءة الملف");
      } finally {
        bump(-1);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [src]);

  if (err)
    return (
      <section className="sheet sheet-fixed items-center justify-center p-[20mm] text-center">
        <div className="text-5xl">📕</div>
        <div className="mt-3 font-display text-xl font-black text-royal-900">{title}</div>
        <p className="mt-2 text-sm text-rose-700">تعذر عرض صفحات الملف ({err}).</p>
      </section>
    );

  if (!pages.length)
    return (
      <section className="sheet sheet-fixed items-center justify-center text-center">
        <div className="no-print animate-pulse font-display text-lg font-bold text-slate-400">⏳ جارٍ تجهيز صفحات «{title}»…</div>
      </section>
    );

  return (
    <>
      {pages.map((p, i) => (
        <section key={i} className="sheet sheet-fixed items-center justify-center p-[6mm]">
          <img src={p} alt={`${title} - صفحة ${i + 1}`} className="max-h-full max-w-full object-contain" />
          {label && (
            <div className="absolute bottom-[3mm] left-0 right-0 text-center text-[8.5px] text-slate-400">
              {label} — صفحة {(i + 1).toLocaleString("ar-EG")} من {pages.length.toLocaleString("ar-EG")}
            </div>
          )}
        </section>
      ))}
    </>
  );
}
