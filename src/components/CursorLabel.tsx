"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const POS_KEY = "cursor-label-pos";

/**
 * بطاقة «مبادرة التعاون | المنصور» التي ترافق مؤشر الماوس.
 * تبقى ظاهرة دائماً في كل الصفحات: فوق الأزرار والحقول والفيديو وأثناء التمرير والسحب، ومن لحظة فتح الصفحة قبل تحريك الماوس.
 * (تُستثنى صفحات الطباعة وعرض اللجنة.)
 * السهم نفسه مؤشر أصلي من المتصفح (globals.css) فلا يتأخر عن اليد. لا تعمل على شاشات اللمس.
 */
export default function CursorLabel() {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const off = pathname.startsWith("/report") || pathname.startsWith("/showcase");

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;

    const draw = () => {
      const k = still ? 1 : 0.28;
      x += (tx - x) * k;
      y += (ty - y) * k;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(draw) : 0;
    };
    const place = (cx: number, cy: number) => {
      const w = el.offsetWidth, h = el.offsetHeight;
      // أسفل السهم، وتنقلب إلى الجهة الأخرى عند حافة الشاشة
      tx = cx + 20 + w > innerWidth - 8 ? cx - w - 10 : cx + 20;
      ty = cy + 24 + h > innerHeight - 8 ? cy - h - 10 : cy + 24;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      place(e.clientX, e.clientY);
      if (!raf) raf = requestAnimationFrame(draw);
    };

    // المتصفح لا يخبرنا بموضع المؤشر قبل أول حركة: نبدأ من آخر موضع معروف، وإلا فمن أعلى وسط الصفحة
    let start = [innerWidth / 2, 90];
    try {
      const saved = JSON.parse(sessionStorage.getItem(POS_KEY) ?? "null");
      if (Array.isArray(saved) && saved.every(Number.isFinite)) start = [Math.min(saved[0], innerWidth), Math.min(saved[1], innerHeight)];
    } catch {}
    place(start[0], start[1]);
    x = tx;
    y = ty;
    draw();
    el.dataset.on = "true";

    const save = (e: PointerEvent) => {
      last = [e.clientX, e.clientY];
    };
    let last = start;
    const store = () => {
      try {
        sessionStorage.setItem(POS_KEY, JSON.stringify(last));
      } catch {}
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", move, { passive: true });
    window.addEventListener("pointermove", save, { passive: true });
    window.addEventListener("pagehide", store);
    return () => {
      cancelAnimationFrame(raf);
      store();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", move);
      window.removeEventListener("pointermove", save);
      window.removeEventListener("pagehide", store);
    };
  }, [off]);

  if (off) return null;
  return (
    <div ref={ref} data-on="false" aria-hidden className="cursor-label no-print">
      <span className="cursor-label-in">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" strokeWidth="5">
          <path d="M12 3.5 A8.5 8.5 0 0 1 20.5 12" stroke="#5680b1" />
          <path d="M20.5 12 A8.5 8.5 0 0 1 12 20.5" stroke="#45a869" />
          <path d="M12 20.5 A8.5 8.5 0 0 1 3.5 12" stroke="#d8ab45" />
          <path d="M3.5 12 A8.5 8.5 0 0 1 12 3.5" stroke="#93a852" />
        </svg>
        <span className="font-semibold">مبادرة التعاون</span>
        <span className="h-3.5 w-px bg-white/35" />
        <span className="text-gold-300">المنصور</span>
      </span>
    </div>
  );
}
