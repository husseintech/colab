"use client";

import { useEffect, useState } from "react";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

export default function InstallApp({ apkUrl, apkInfo }: { apkUrl: string; apkInfo: { sizeMb: string; version: string } | null }) {
  const [evt, setEvt] = useState<BIPEvent | null>(null);
  const [os, setOs] = useState<"android" | "ios" | "other">("other");
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    setOs(/android/i.test(ua) ? "android" : /iphone|ipad|ipod/i.test(ua) ? "ios" : "other");
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    const h = (e: Event) => {
      e.preventDefault();
      setEvt(e as BIPEvent);
    };
    window.addEventListener("beforeinstallprompt", h);
    window.addEventListener("appinstalled", () => setInstalled(true));
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);

  if (installed) return <div className="card p-6 text-center text-lg font-bold text-emerald-700">✅ التطبيق مثبّت على جهازك ويعمل الآن</div>;

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="card p-6">
        <div className="text-5xl">🤖</div>
        <h3 className="mt-2 font-display text-xl font-black text-royal-900">أندرويد — ملف التطبيق (APK)</h3>
        {apkInfo ? (
          <>
            <a href={apkUrl} download className="btn-emerald mt-4 block px-6 py-3 text-center text-lg">⬇ تحميل التطبيق ({apkInfo.sizeMb} ميجا)</a>
            <p className="mt-2 text-xs text-slate-500">الإصدار {apkInfo.version}</p>
            <ol className="mt-4 list-decimal space-y-2 ps-5 text-sm leading-7 text-slate-700">
              <li>اضغط «تحميل التطبيق» وانتظر انتهاء التحميل.</li>
              <li>افتح الملف من إشعار التحميل أو من تطبيق «الملفات».</li>
              <li>إذا ظهرت رسالة منع، اضغط «الإعدادات» ثم فعّل <b>السماح من هذا المصدر</b>، وارجع واضغط «تثبيت».</li>
              <li>افتح التطبيق من أيقونة 🤝 على شاشتك.</li>
            </ol>
            <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs leading-6 text-amber-800">قد يعرض الجهاز تنبيهاً لأن التطبيق من خارج المتجر، وهذا طبيعي. التطبيق خاص بمدرسة ذكور المنصور الأساسية ولا يطلب أي صلاحيات.</p>
          </>
        ) : (
          <p className="mt-4 rounded-xl bg-slate-100 p-4 text-sm text-slate-600">ملف التطبيق قيد التجهيز، وسيظهر هنا قريباً. في هذه الأثناء يمكنك استخدام التثبيت المباشر من المتصفح.</p>
        )}
        {os === "android" && evt && (
          <button className="btn-primary mt-4 w-full py-3" onClick={() => evt.prompt()}>أو ثبّته مباشرة من المتصفح (دون ملف)</button>
        )}
      </div>

      <div className="card p-6">
        <div className="text-5xl">🍎</div>
        <h3 className="mt-2 font-display text-xl font-black text-royal-900">آيفون وأجهزة أخرى — تثبيت من المتصفح</h3>
        {os === "ios" ? (
          <ol className="mt-4 list-decimal space-y-2 ps-5 text-sm leading-7 text-slate-700">
            <li>افتح هذه الصفحة من متصفح <b>Safari</b>.</li>
            <li>اضغط زر المشاركة <span className="text-lg">⬆️</span> أسفل الشاشة.</li>
            <li>اختر <b>«إضافة إلى الشاشة الرئيسية»</b>.</li>
            <li>اضغط «إضافة»، وستجد أيقونة التطبيق على شاشتك.</li>
          </ol>
        ) : evt ? (
          <button className="btn-primary mt-4 w-full py-3 text-lg" onClick={() => evt.prompt()}>📲 تثبيت التطبيق الآن</button>
        ) : (
          <p className="mt-4 text-sm leading-7 text-slate-700">
            على الحاسوب أو متصفح كروم: اضغط على أيقونة التثبيت في شريط العنوان. على آيفون: افتح الصفحة من Safari ثم «مشاركة» ← «إضافة إلى الشاشة الرئيسية».
          </p>
        )}
        <p className="mt-4 text-xs leading-6 text-slate-500">هذه الطريقة تعمل على جميع الأجهزة وتتحدّث تلقائياً.</p>
      </div>
    </div>
  );
}
