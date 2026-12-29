import Link from "next/link";
import { SITE, SECTIONS } from "@/lib/site";
import Logo from "./Logo";

const LINKS = [
  { href: "/gallery", label: "معرض الإنجاز" },
  { href: "/games", label: "الألعاب التعليمية" },
  { href: "/games/leaderboard", label: "لوحة المتصدرين" },
  { href: "/portfolio/shura-platform", label: "منبر الشورى الطلابي" },
  { href: "/app", label: "تطبيق الهاتف" },
  { href: "/verify", label: "التحقق من شهادة" },
  { href: "/privacy", label: "سياسة الخصوصية" },
  { href: "/admin", label: "لوحة الإدارة" },
];

export default function SiteFooter() {
  return (
    <footer className="no-print mt-24 bg-royal-950 text-royal-100">
      <div className="flex h-1.5" aria-hidden>
        <span className="flex-1 bg-royal-600" />
        <span className="flex-1 bg-emerald-600" />
        <span className="flex-1 bg-gold-400" />
        <span className="flex-1 bg-olive-600" />
      </div>
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-4">
            <Logo className="h-16 w-16" />
            <div>
              <div className="font-display text-lg font-semibold text-white">{SITE.name}</div>
              <div className="mt-1 text-sm text-royal-200">{SITE.school}</div>
            </div>
          </div>
          <p className="mt-6 max-w-sm text-sm leading-7 text-royal-200">
            {SITE.ministry}، {SITE.directorate}. برنامج تعزيز القيم في المدارس للعام الدراسي {SITE.year}.
          </p>
          <p className="mt-3 text-sm text-white">
            {SITE.principalTitle}: {SITE.principal}
          </p>
        </div>
        <div className="md:col-span-4">
          <h2 className="mb-4 font-display font-medium text-white">برامج المبادرة</h2>
          <ul className="space-y-2.5 text-sm">
            {SECTIONS.map((s) => (
              <li key={s.key}><Link href={`/portfolio/${s.key}`} className="hover:text-white hover:underline">{s.title}</Link></li>
            ))}
          </ul>
        </div>
        <div className="md:col-span-3">
          <h2 className="mb-4 font-display font-medium text-white">روابط سريعة</h2>
          <ul className="space-y-2.5 text-sm">
            {LINKS.map((l) => (
              <li key={l.href}><Link href={l.href} className="hover:text-white hover:underline">{l.label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-5 text-center text-xs text-royal-300">
        © {new Date().getFullYear()} {SITE.school}. جميع الحقوق محفوظة.
      </div>
    </footer>
  );
}
