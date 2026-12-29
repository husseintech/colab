"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useState } from "react";
import { cn, toImageUrl } from "@/lib/utils";

/**
 * صورة غلاف تملأ إطارها. بعض صور الهاتف تحمل شريطاً أبيض أسفلها باسم الجهاز،
 * فتُكبَّر قليلاً من الأعلى ليخرج الشريط من إطار الغلاف (الصورة الكاملة تبقى في الألبوم والتقرير).
 * يُعرف الشريط من أبعاد الصورة: العريضة جداً (1.88) أو القريبة من المربع (1.106).
 */
function stripZoom(w: number, h: number) {
  const r = w / h;
  if (w < 1000) return "";
  if (r > 1.7) return "origin-top scale-[1.22]";
  if (Math.abs(r - 1.106) < 0.006) return "origin-top scale-[1.12]";
  return "";
}

export default function CoverImage({ src, alt = "", className, eager = false }: { src: string; alt?: string; className?: string; eager?: boolean }) {
  const [zoom, setZoom] = useState("");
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
      className={cn("h-full w-full object-cover object-[50%_28%]", zoom, className)}
    />
  );
}
