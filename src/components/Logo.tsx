/** الشعار المعتمد لمبادرة «قيمة التعاون» — مدرسة ذكور المنصور الأساسية */
export default function Logo({ className = "h-10 w-10", large = false }: { className?: string; large?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={large ? "/brand/logo.webp" : "/brand/logo-256.webp"}
      alt="شعار مبادرة قيمة التعاون - مدرسة ذكور المنصور الأساسية"
      className={`${className} shrink-0 rounded-full bg-white object-contain`}
      decoding="async"
    />
  );
}
