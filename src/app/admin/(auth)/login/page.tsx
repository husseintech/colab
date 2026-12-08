import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import Logo from "@/components/Logo";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "دخول الإدارة", robots: { index: false } };

export default async function AdminLogin() {
  if (await getAdmin()) redirect("/admin");
  return (
    <div className="bg-pattern flex min-h-screen items-center justify-center bg-gradient-to-br from-royal-800 to-royal-950 px-4">
      <div className="card w-full max-w-md overflow-hidden">
        <div className="bg-royal-50 p-8 text-center">
          <Logo className="mx-auto h-20 w-20" />
          <h1 className="mt-3 font-display text-2xl font-black text-royal-900">لوحة تحكم الإدارة</h1>
          <p className="text-sm text-slate-600">{SITE.name} — {SITE.school}</p>
        </div>
        <AdminLoginForm />
        <div className="border-t border-slate-100 p-4 text-center text-sm text-slate-500">
          هل أنت طالب؟ <a href="/games/login" className="font-bold text-royal-700 hover:underline">دخول الطلبة ←</a>
        </div>
      </div>
    </div>
  );
}
