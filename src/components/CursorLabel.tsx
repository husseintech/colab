"use client";

import { useEffect, useRef } from "react";

/** الأماكن الوحيدة التي تختفي فيها البطاقة: الكتابة والفيديو */
const HIDE_OVER = "input,textarea,select,iframe,video";

/**
 * بطاقة «مبادرة التعاون | المنصور» التي ترافق مؤشر الماوس.
 * تبقى ظاهرة في كل صفحات الموقع، ولا تختفي إلا فوق حقول الكتابة والفيديو وأثناء السحب (كقطع البازل).
 * السهم نفسه مؤشر أصلي من المتصفح (globals.css) فلا يتأخر عن اليد. لا تعمل على شاشات اللمس.
 */
export default function CursorLabel() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    let started = false;

    const draw = () => {
      const k = still ? 1 : 0.28;
      x += (tx - x) * k;
      y += (ty - y) * k;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(draw) : 0;
    };
    const show = (on: boolean) => {
      el.dataset.on = String(on);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const w = el.offsetWidth, h = el.offsetHeight;
      // أسفل السهم، وتنقلب إلى الجهة الأخرى عند حافة الشاشة
      tx = e.clientX + 20 + w > innerWidth - 8 ? e.clientX - w - 10 : e.clientX + 20;
      ty = e.clientY + 24 + h > innerHeight - 8 ? e.clientY - h - 10 : e.clientY + 24;
      if (!started) {
        started = true;
        x = tx;
        y = ty;
      }
      show(e.buttons === 0 && !(e.target as Element).closest?.(HIDE_OVER));
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const leave = () => show(false);

    // pointerover يلتقط الدخول إلى الفيديو المضمّن، وتغيّر ما تحت المؤشر أثناء التمرير
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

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
