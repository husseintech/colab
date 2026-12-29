"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import Logo from "./Logo";

const NAV = [
  { href: "/portfolio", label: "سجل الإنجاز" },
  { href: "/gallery", label: "معرض الإنجاز" },
  { href: "/portfolio/taawun-portal", label: "الخطة الإجرائية" },
  { href: "/portfolio/partnership-survey", label: "الاستفتاء" },
  { href: "/games", label: "الألعاب التعليمية" },
  { href: "/portfolio/honor-board", label: "فرسان التعاون" },
  { href: "/app", label: "التطبيق" },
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
  const studentLabel = studentName ? `أهلاً ${studentName.split(" ")[0]}` : "دخول الطلبة";
  const adminName = useAdminName();
  const adminLabel = adminName ? `أهلاً ${greetingName(adminName)}` : "دخول الإدارة";
  // على الهاتف لا يتسع الشريط لزرين: يظهر ترحيب المدير مكان زر الطلبة إن لم يكن هناك طالب داخل
  const adminOnTop = Boolean(adminName) && !studentName;
  // الرابط الأدق فقط يُعلَّم نشطاً (صفحة الاستفتاء لا تُعلِّم «سجل الإنجاز» معها)
  const best = NAV.filter((n) => pathname.startsWith(n.href)).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const active = (href: string) => (href === "/" ? pathname === "/" : href === best);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-royal-100 bg-white">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center gap-4 px-4">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <Logo className="h-12 w-12" />
          <div className="leading-tight">
            <div className="font-display text-base font-semibold text-royal-900">قيمة التعاون</div>
            <div className="mt-0.5 hidden text-xs text-slate-600 min-[400px]:block">{SITE.school}</div>
          </div>
        </Link>

        <nav className="ms-auto hidden h-full items-center xl:flex" aria-label="التنقل الرئيسي">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active(n.href) ? "page" : undefined}
              className={cn(
                "flex h-full items-center border-b-[3px] px-3 pt-[3px] text-[15px] font-medium transition-colors",
                active(n.href) ? "border-gold-400 text-royal-900" : "border-transparent text-slate-600 hover:text-royal-900",
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <Link href="/admin" className="ms-3 hidden whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold text-royal-800 ring-1 ring-royal-200 hover:bg-royal-50 xl:block">
          {adminLabel}
        </Link>
        <Link href={studentHref} className="hidden whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 xl:block">
          {studentLabel}
        </Link>

        <Link
          href={adminOnTop ? "/admin" : studentHref}
          className={cn(
            "ms-auto whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-semibold xl:hidden",
            adminOnTop ? "text-royal-800 ring-1 ring-royal-200" : "bg-emerald-600 text-white",
          )}
        >
          {adminOnTop ? adminLabel : studentLabel}
        </Link>
        <button
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-royal-900 ring-1 ring-royal-200 xl:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>
      {open && (
        <nav className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-royal-100 bg-white px-4 pb-6 pt-2 xl:hidden" aria-label="القائمة">
          {[{ href: "/", label: "الرئيسية" }, ...NAV].map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className={cn("block border-b border-royal-50 py-3.5 text-lg font-medium", active(n.href) ? "text-emerald-600" : "text-royal-900")}
            >
              {n.label}
            </Link>
          ))}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link href={studentHref} onClick={() => setOpen(false)} className="btn-emerald">{studentLabel}</Link>
            <Link href="/admin" onClick={() => setOpen(false)} className="btn-ghost">{adminLabel}</Link>
          </div>
        </nav>
      )}
    </header>
  );
}
