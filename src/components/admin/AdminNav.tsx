"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import Logo from "@/components/Logo";

const GROUPS: { title: string; items: { href: string; label: string; icon: string }[] }[] = [
  {
    title: "عام",
    items: [
      { href: "/admin", label: "لوحة المعلومات", icon: "📊" },
      { href: "/admin/settings", label: "إعدادات الموقع والفيديو", icon: "⚙️" },
      { href: "/admin/admins", label: "حسابات الإدارة", icon: "🔐" },
    ],
  },
  {
    title: "سجل الإنجاز",
    items: [
      { href: "/admin/r/activities", label: "الأنشطة الموثقة", icon: "🗂️" },
      { href: "/admin/r/plan", label: "الخطة الإجرائية", icon: "🗓️" },
      { href: "/admin/r/honor", label: "لوحة الشرف", icon: "🏆" },
    ],
  },
  {
    title: "التقارير والمطبوعات",
    items: [
      { href: "/admin/magazine", label: "مجلة الإنجاز", icon: "📖" },
      { href: "/admin/reports", label: "تقارير الأنشطة", icon: "🖨️" },
      { href: "/admin/documents", label: "الملفات الخارجية", icon: "📎" },
    ],
  },
  {
    title: "المشاركة والطلبات",
    items: [
      { href: "/admin/survey", label: "نتائج الاستبانة", icon: "📈" },
      { href: "/admin/r/survey-options", label: "خيارات الاستفتاء", icon: "🗳️" },
      { href: "/admin/r/peer-tutors", label: "طلبات أقران العطاء", icon: "🎓" },
      { href: "/admin/r/peer-sessions", label: "جلسات أقران العطاء", icon: "📝" },
      { href: "/admin/r/volunteers", label: "الفريق التطوعي", icon: "🫒" },
      { href: "/admin/r/shura", label: "منبر الشورى", icon: "💬" },
    ],
  },
  {
    title: "الألعاب",
    items: [
      { href: "/admin/students", label: "حسابات الطلبة", icon: "🎮" },
      { href: "/admin/rooms", label: "غرف التحدي الجماعي", icon: "🏁" },
      { href: "/admin/puzzle", label: "ركّبها معاً (بازل جماعي)", icon: "🧩" },
      { href: "/admin/leaderboard", label: "المتصدرون (تصفير)", icon: "🏅" },
    ],
  },
  {
    title: "أدوات التوثيق",
    items: [
      { href: "/admin/certificates", label: "مولد الشهادات", icon: "📜" },
      { href: "/admin/r/certificates", label: "سجل الشهادات", icon: "🗃️" },
      { href: "/admin/qr", label: "مولد رموز QR", icon: "🔳" },
    ],
  },
];

export default function AdminNav({ name }: { name: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <>
      <div className="no-print flex items-center justify-between bg-royal-950 px-4 py-3 text-white lg:hidden">
        <div className="min-w-0">
          <div className="font-display font-extrabold">لوحة الإدارة</div>
          <div className="truncate text-xs text-royal-300">مرحباً، {name}</div>
        </div>
        <button onClick={() => setOpen((o) => !o)} className="rounded-lg px-3 py-1 ring-1 ring-white/30">☰</button>
      </div>
      <aside
        className={cn(
          "no-print shrink-0 bg-royal-950 text-royal-100 lg:sticky lg:top-0 lg:block lg:h-screen lg:w-72 lg:overflow-y-auto",
          open ? "block" : "hidden",
        )}
      >
        <div className="hidden items-center gap-3 border-b border-white/10 p-5 lg:flex">
          <Logo className="h-11 w-11" />
          <div>
            <div className="font-display font-extrabold text-white">لوحة الإدارة</div>
            <div className="text-xs text-royal-300">مرحباً، {name}</div>
          </div>
        </div>
        <nav className="space-y-5 p-4">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <div className="mb-1.5 px-3 text-xs font-bold text-royal-400">{g.title}</div>
              {g.items.map((it) => (
                <Link
                  key={it.href}
                  href={it.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-semibold transition",
                    isActive(it.href) ? "bg-gold-400 text-royal-950" : "hover:bg-white/10",
                  )}
                >
                  <span>{it.icon}</span>
                  {it.label}
                </Link>
              ))}
            </div>
          ))}
          <div className="space-y-1 border-t border-white/10 pt-4">
            <Link href="/" target="_blank" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-white/10">🌐 عرض الموقع</Link>
            <button
              onClick={async () => {
                await fetch("/api/admin/logout", { method: "POST" });
                router.replace("/admin/login");
                router.refresh();
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-rose-300 hover:bg-white/10"
            >
              🚪 تسجيل الخروج
            </button>
          </div>
        </nav>
      </aside>
    </>
  );
}
