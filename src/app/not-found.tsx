import Link from "next/link";

export default function NotFound() {
  return (
    <div className="bg-geo flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <div className="text-7xl">🧭</div>
      <h1 className="mt-4 font-display text-4xl font-black text-royal-900">الصفحة غير موجودة</h1>
      <p className="mt-2 text-slate-600">ربما نُقلت الصفحة أو أن الرابط غير صحيح.</p>
      <Link href="/" className="btn-primary mt-6">العودة إلى الرئيسية</Link>
    </div>
  );
}
