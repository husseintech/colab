import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import InstallApp from "@/components/InstallApp";
import { SITE } from "@/lib/site";

export const metadata = { title: "حمّل التطبيق" };

function apkInfo() {
  try {
    const dir = join(process.cwd(), "public", "app");
    const f = join(dir, "qimat-altaawun.apk");
    if (!existsSync(f)) return null;
    const sizeMb = (statSync(f).size / 1048576).toFixed(1);
    let version = "1.0";
    try {
      version = JSON.parse(readFileSync(join(dir, "version.json"), "utf8")).version ?? version;
    } catch {}
    return { sizeMb, version };
  } catch {
    return null;
  }
}

export default function AppPage() {
  const info = apkInfo();
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8 text-center">
        <img src="/icons/icon-192.png" alt="" className="mx-auto h-28 w-28 rounded-3xl shadow-lg" />
        <h1 className="mt-4 font-display text-3xl font-black text-royal-900">تطبيق {SITE.name}</h1>
        <p className="mt-2 text-slate-600">للطلاب وأولياء الأمور — {SITE.school}</p>
      </div>
      <InstallApp apkUrl="/app/qimat-altaawun.apk" apkInfo={info} />
      <div className="mt-8 grid gap-3 text-center sm:grid-cols-3">
        {[["🎮", "ألعاب تعليمية للصفوف الأول–الرابع"], ["🏁", "غرف تحدٍّ جماعية مباشرة"], ["📸", "أنشطة المبادرة وسجل الإنجاز"]].map(([i, t]) => (
          <div key={t} className="card p-4"><div className="text-3xl">{i}</div><p className="mt-1 text-sm font-bold text-royal-900">{t}</p></div>
        ))}
      </div>
    </div>
  );
}
