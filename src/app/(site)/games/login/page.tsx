import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getStudent } from "@/lib/auth";
import StudentLoginForm from "@/components/games/StudentLoginForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "دخول الطلبة" };

export default async function StudentLogin({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/games") ? next : "/games";
  if (await getStudent()) redirect(safeNext);
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <div className="card w-full overflow-hidden">
        <div className="bg-pattern bg-gradient-to-br from-emerald-600 to-royal-800 p-8 text-center text-white">
          <div className="text-6xl">🎒</div>
          <h1 className="mt-3 font-display text-2xl font-black">دخول الطلبة</h1>
          <p className="mt-1 text-sm text-white/80">مركز الألعاب التعليمية</p>
        </div>
        <StudentLoginForm next={safeNext} />
        <div className="border-t border-slate-100 p-4 text-center text-sm text-slate-500">
          هل أنت من الإدارة أو المعلمين؟ <a href="/admin/login" className="font-bold text-royal-700 hover:underline">دخول الإدارة</a>
        </div>
      </div>
    </div>
  );
}
