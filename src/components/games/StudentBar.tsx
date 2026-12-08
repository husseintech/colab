"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { STUDENT_EVENT } from "@/components/SiteHeader";

type Student = { name: string; grade: string; username: string } | null;

export default function StudentBar({ student }: { student: Student }) {
  const router = useRouter();
  if (!student)
    return (
      <div className="card flex flex-wrap items-center justify-between gap-4 bg-gradient-to-l from-gold-50 to-white p-5 ring-gold-200">
        <div className="flex items-center gap-3">
          <span className="text-4xl">👋</span>
          <div>
            <div className="font-display text-lg font-extrabold text-royal-900">سجّل دخولك لحفظ نقاطك وشاراتك</div>
            <div className="text-sm text-slate-600">استخدم رقمك المدرسي وكلمة المرور التي زودتك بها المدرسة.</div>
          </div>
        </div>
        <Link href="/games/login" className="btn-primary">تسجيل دخول الطالب</Link>
      </div>
    );

  return (
    <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
      <div className="flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-royal-500 to-emerald-500 text-xl font-black text-white">
          {student.name.charAt(0)}
        </span>
        <div>
          <div className="font-display text-lg font-extrabold text-royal-900">أهلاً {student.name}</div>
          <div className="text-sm text-slate-500">الصف {student.grade} • الرقم المدرسي {student.username}</div>
        </div>
      </div>
      <div className="flex gap-2">
        <Link href="/games/profile" className="btn-ghost">🎖️ ملفي وشاراتي</Link>
        <button
          className="btn-ghost"
          onClick={async () => {
            await fetch("/api/student/logout", { method: "POST" });
            window.dispatchEvent(new Event(STUDENT_EVENT));
            router.refresh();
          }}
        >
          خروج
        </button>
      </div>
    </div>
  );
}
