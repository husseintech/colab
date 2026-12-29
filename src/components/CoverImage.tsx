"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useState } from "react";
import { cn, toImageUrl } from "@/lib/utils";

/** الأبعاد المعتادة للصور؛ الشريط يضيف إلى الارتفاع فيُخرج الصورة عنها */
const STANDARD = [1, 4 / 3, 3 / 2, 16 / 9];

/**
 * صورة غلاف تملأ إطارها. كاميرا الهاتف تضيف أسفل بعض الصور شريطاً أبيض باسم الجهاز ارتفاعه نحو 8.8٪ من عرض الصورة،
 * فتُكبَّر الصورة من الأعلى بالقدر الذي يُخرج الشريط من الإطار (الصورة الكاملة تبقى في الألبوم والتقرير).
 */
function stripZoom(w: number, h: number) {
  const r = w / h;
  if (w < 900 || STANDARD.some((x) => Math.abs(r - x) < 0.012 || Math.abs(1 / r - x) < 0.012)) return 1;
  return Math.min(1.25, 1 / (1 - 0.088 * r) + 0.02);
}

export default function CoverImage({ src, alt = "", className, eager = false }: { src: string; alt?: string; className?: string; eager?: boolean }) {
  const [zoom, setZoom] = useState(1);
  const measure = (el: HTMLImageElement) => setZoom(stripZoom(el.naturalWidth, el.naturalHeight));
  // الصورة قد تكتمل قبل تفعيل React فلا يصل حدث onLoad
  const ref = useCallback((el: HTMLImageElement | null) => {
    if (el?.complete && el.naturalWidth) measure(el);
  }, []);
  return (
    <img
      ref={ref}
      src={toImageUrl(src)}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      referrerPolicy="no-referrer"
      onLoad={(e) => measure(e.currentTarget)}
      style={zoom > 1 ? { transform: `scale(${zoom.toFixed(3)})`, transformOrigin: "top" } : undefined}
      className={cn("h-full w-full object-cover object-[50%_28%]", className)}
    />
  );
}
