"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import Logo from "./Logo";

const NAV = [
  { href: "/", label: "الرئيسية" },
  { href: "/portfolio", label: "سجل الإنجاز" },
  { href: "/gallery", label: "معرض الإنجاز" },
  { href: "/portfolio/taawun-portal", label: "الخطة الإجرائية" },
  { href: "/portfolio/partnership-survey", label: "الاستفتاء" },
  { href: "/games", label: "الألعاب التعليمية" },
  { href: "/portfolio/honor-board", label: "فرسان التعاون" },
  { href: "/app", label: "📲 حمّل التطبيق" },
];

export const STUDENT_EVENT = "colab-student-change";

function useStudentName() {
  const pathname = usePathname();
  const [name, setName] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/student/me", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => alive && setName(j?.student?.name ?? null))
        .catch(() => alive && setName(null));
    load();
    window.addEventListener(STUDENT_EVENT, load);
    return () => {
      alive = false;
      window.removeEventListener(STUDENT_EVENT, load);
    };
  }, [pathname]);
  return name;
}

function useAdminName() {
  const pathname = usePathname();
  const [name, setName] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    fetch("/api/admin/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => alive && setName(j?.admin?.name ?? null))
      .catch(() => alive && setName(null));
    return () => {
      alive = false;
    };
  }, [pathname]);
  return name;
}

/** الاسم الأول للترحيب، مع إبقاء الأسماء المركبة (عبد الله، أبو أحمد) و«إدارة المدرسة» كاملة */
function greetingName(full: string) {
  const [first, second] = full.trim().split(/\s+/);
  return second && ["عبد", "أبو", "ابو", "إدارة"].includes(first) ? `${first} ${second}` : first;
}

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const studentName = useStudentName();
  const studentHref = studentName ? "/games" : "/games/login";
  const studentLabel = studentName ? `🎮 أهلاً ${studentName.split(" ")[0]}` : "🎒 دخول الطلبة";
  const adminName = useAdminName();
  const adminLabel = adminName ? `🛡️ أهلاً ${greetingName(adminName)}` : "🛡️ دخول الإدارة";
  // على الهاتف لا يتسع الشريط لزرين: يظهر ترحيب المدير مكان زر الطلبة إن لم يكن هناك طالب داخل
  const adminOnTop = Boolean(adminName) && !studentName;
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/10 bg-royal-900/95 text-white backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <Logo className="h-11 w-11" />
          <div className="leading-tight">
            <div className="font-display text-lg font-extrabold">{SITE.name}</div>
            <div className="text-xs text-royal-200">{SITE.school}</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-semibold transition",
                active(n.href) ? "bg-white/15 text-gold-300" : "text-royal-100 hover:bg-white/10",
              )}
            >
              {n.label}
            </Link>
          ))}
          <Link href={studentHref} className="ms-2 rounded-lg bg-emerald-500 px-3 py-2 text-sm font-bold text-white hover:bg-emerald-400">
            {studentLabel}
          </Link>
          <Link href="/admin" className="whitespace-nowrap rounded-lg bg-gold-400 px-3 py-2 text-sm font-bold text-royal-950 hover:bg-gold-300">
            {adminLabel}
          </Link>
        </nav>

        <Link
          href={adminOnTop ? "/admin" : studentHref}
          className={cn(
            "ms-auto whitespace-nowrap rounded-lg px-3 py-2 text-sm font-bold lg:hidden",
            adminOnTop ? "bg-gold-400 text-royal-950" : "bg-emerald-500 text-white",
          )}
        >
          {adminOnTop ? adminLabel : studentLabel}
        </Link>
        <button
          className="rounded-lg p-2 ring-1 ring-white/20 lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="القائمة"
          aria-expanded={open}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>
      {open && (
        <nav className="border-t border-white/10 px-4 pb-4 lg:hidden">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className={cn("block rounded-lg px-3 py-2.5 font-semibold", active(n.href) ? "bg-white/15 text-gold-300" : "text-royal-100")}
            >
              {n.label}
            </Link>
          ))}
          <Link href={studentHref} onClick={() => setOpen(false)} className="mt-2 block rounded-lg bg-emerald-500 px-3 py-2.5 text-center font-bold text-white">
            {studentLabel}
          </Link>
          <Link href="/admin" onClick={() => setOpen(false)} className="mt-2 block rounded-lg bg-gold-400 px-3 py-2.5 text-center font-bold text-royal-950">
            {adminLabel}
          </Link>
        </nav>
      )}
    </header>
  );
}
