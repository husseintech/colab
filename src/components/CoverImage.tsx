"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useState } from "react";
import { cn, toImageUrl } from "@/lib/utils";

/**
 * صورة غلاف تملأ إطارها. صور الهاتف العريضة تحمل شريطاً أبيض أسفلها باسم الجهاز،
 * فتُكبَّر قليلاً من الأعلى ليخرج الشريط من إطار الغلاف (الصورة الكاملة تبقى في الألبوم والتقرير).
 */
export default function CoverImage({ src, alt = "", className, eager = false }: { src: string; alt?: string; className?: string; eager?: boolean }) {
  const [wide, setWide] = useState(false);
  const measure = (el: HTMLImageElement) => setWide(el.naturalWidth >= 1000 && el.naturalWidth / el.naturalHeight > 1.7);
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
      className={cn("h-full w-full object-cover object-[50%_28%]", wide && "origin-top scale-[1.22]", className)}
    />
  );
}
