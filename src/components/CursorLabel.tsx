"use client";

import { useEffect, useRef } from "react";

/** لا تظهر البطاقة فوق ما يُضغط أو يُكتب فيه حتى لا تحجبه */
const INTERACTIVE = "a,button,input,textarea,select,label,iframe,video,.cursor-pointer";
/** مدة ظهور البطاقة في أي مكان بعد أول حركة للماوس عند دخول الموقع */
const WELCOME_MS = 5000;

/**
 * بطاقة «مبادرة التعاون | المنصور» التي ترافق مؤشر الماوس.
 * تظهر عند الدخول، ثم في واجهة الرئيسية ورؤوس الصفحات (العناصر الموسومة data-cursor-label) وتختفي في مناطق القراءة.
 * السهم نفسه مؤشر أصلي من المتصفح (globals.css) فلا يتأخر عن اليد. لا تعمل على شاشات اللمس.
 */
export default function CursorLabel() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, first = 0;
    let target: Element | null = null;

    const draw = () => {
      const k = still ? 1 : 0.22;
      x += (tx - x) * k;
      y += (ty - y) * k;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(draw) : 0;
    };
    const refresh = () => {
      const zone = Boolean(target?.closest("[data-cursor-label]")) || Date.now() - first < WELCOME_MS;
      el.dataset.on = String(zone && !target?.closest(INTERACTIVE));
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const w = el.offsetWidth, h = el.offsetHeight;
      // أسفل السهم، وتنقلب إلى الجهة الأخرى عند حافة الشاشة
      tx = e.clientX + 20 + w > innerWidth - 8 ? e.clientX - w - 10 : e.clientX + 20;
      ty = e.clientY + 24 + h > innerHeight - 8 ? e.clientY - h - 10 : e.clientY + 24;
      if (!first) {
        first = Date.now();
        x = tx;
        y = ty;
        timer = window.setTimeout(refresh, WELCOME_MS + 50);
      }
      target = e.target as Element;
      refresh();
      if (!raf) raf = requestAnimationFrame(draw);
    };
    let timer = 0;
    // الصفحة قد تتحرك تحت المؤشر دون أن يتحرك هو
    const hide = () => { el.dataset.on = "false"; };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", hide, { passive: true });
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", hide);
      document.documentElement.removeEventListener("pointerleave", hide);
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
