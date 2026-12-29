import Link from "next/link";
import { ChevronLeft } from "lucide-react";

/** رأس الصفحات الداخلية: لون الشعار الكحلي، وطرف حلقة التعاون عند الحافة */
export default function PageHero({
  title,
  subtitle,
  crumbs = [],
  children,
}: {
  title: string;
  subtitle?: string;
  crumbs?: { href: string; label: string }[];
  children?: React.ReactNode;
}) {
  return (
    <section data-cursor-label className="relative overflow-hidden bg-royal-900 text-white">
      <svg viewBox="0 0 400 400" className="pointer-events-none absolute -left-32 top-1/2 hidden h-[420px] w-[420px] -translate-y-1/2 md:block" fill="none" strokeWidth="46" strokeLinecap="round" aria-hidden>
        <path d="M200 40 A160 160 0 0 1 360 200" stroke="#264d80" />
        <path d="M360 200 A160 160 0 0 1 200 360" stroke="#17733b" />
        <path d="M200 360 A160 160 0 0 1 40 200" stroke="#66792f" />
        <path d="M200 40 A160 160 0 0 1 313 87" stroke="#d8ab45" />
      </svg>
      <div className="relative mx-auto max-w-7xl px-4 py-10 md:py-14">
        {crumbs.length > 0 && (
          <nav className="mb-4 flex flex-wrap items-center gap-1 text-sm text-royal-200" aria-label="مسار الصفحة">
            <Link href="/" className="hover:text-white">الرئيسية</Link>
            {crumbs.map((c) => (
              <span key={c.href} className="flex items-center gap-1">
                <ChevronLeft className="h-4 w-4" aria-hidden />
                <Link href={c.href} className="hover:text-white">{c.label}</Link>
              </span>
            ))}
          </nav>
        )}
        <h1 className="max-w-4xl font-display text-3xl font-semibold leading-snug md:text-[2.6rem]">{title}</h1>
        {subtitle && <p className="mt-3 max-w-2xl leading-8 text-royal-100">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
