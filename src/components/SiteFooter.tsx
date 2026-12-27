import Link from "next/link";
import { SITE, SECTIONS } from "@/lib/site";
import Logo from "./Logo";

export default function SiteFooter() {
  return (
    <footer className="no-print mt-20 bg-royal-950 text-royal-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <Logo className="h-12 w-12" />
            <div>
              <div className="font-display text-xl font-extrabold text-white">{SITE.name}</div>
              <div className="text-sm text-royal-300">{SITE.school}</div>
            </div>
          </div>
          <p className="mt-4 text-sm leading-7 text-royal-200">
            {SITE.ministry} — {SITE.directorate}. برنامج تعزيز القيم في المدارس للعام الدراسي {SITE.year}.
          </p>
          <p className="mt-3 font-naskh text-lg text-gold-300">
            بإشراف {SITE.principalTitle}: {SITE.principal}
          </p>
        </div>
        <div>
          <h3 className="mb-3 font-bold text-white">أقسام المبادرة</h3>
          <ul className="grid grid-cols-1 gap-1.5 text-sm sm:grid-cols-2">
            {SECTIONS.map((s) => (
              <li key={s.key}>
                <Link href={`/portfolio/${s.key}`} className="hover:text-gold-300">
                  {s.icon} {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-bold text-white">روابط سريعة</h3>
          <ul className="space-y-1.5 text-sm">
            <li><Link href="/gallery" className="hover:text-gold-300">🎞️ معرض الإنجاز بالصور والفيديو</Link></li>
            <li><Link href="/games" className="hover:text-gold-300">🎮 الألعاب التعليمية</Link></li>
            <li><Link href="/games/leaderboard" className="hover:text-gold-300">🏅 لوحة المتصدرين</Link></li>
            <li><Link href="/portfolio/shura-platform" className="hover:text-gold-300">💬 منبر الشورى الطلابي</Link></li>
            <li><Link href="/verify" className="hover:text-gold-300">📜 التحقق من شهادة</Link></li>
            <li><Link href="/privacy" className="hover:text-gold-300">🛡️ سياسة الخصوصية</Link></li>
            <li><Link href="/admin" className="hover:text-gold-300">🔐 لوحة الإدارة</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-royal-300">
        © {new Date().getFullYear()} {SITE.school} — جميع الحقوق محفوظة
      </div>
    </footer>
  );
}
