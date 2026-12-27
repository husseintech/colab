/** حالة ربط Google Drive في صفحة الإعدادات (مكوّن خادم) */
export default function GoogleDriveCard({ configured, connected, flash }: { configured: boolean; connected: boolean; flash?: string }) {
  const msg =
    flash === "ok" ? "✓ تم الربط بنجاح" : flash === "denied" ? "لم تُمنح الموافقة" : flash === "error" ? "تعذّر إكمال الربط، حاول مجدداً" : "";
  return (
    <div className="card mb-6 p-5">
      <h2 className="mb-1 font-display text-lg font-extrabold text-royal-900">☁️ رفع الصور والملفات إلى Google Drive</h2>
      {!configured ? (
        <p className="text-sm leading-7 text-slate-600">
          غير مُفعّل: يلزم إضافة <code dir="ltr">GOOGLE_CLIENT_ID</code> و<code dir="ltr">GOOGLE_CLIENT_SECRET</code> في إعدادات Vercel أولاً.
        </p>
      ) : (
        <>
          <p className="mb-3 text-sm leading-7 text-slate-600">
            {connected
              ? "الحساب مربوط: الصور والملفات المرفوعة من لوحة الإدارة تُحفظ تلقائياً في Google Drive (مجلد «قيمة التعاون - ملفات المنصة»)."
              : "الحساب غير مربوط بعد: الرفع المباشر متوقف. اربط الحساب لتُحفظ الصور والملفات في Drive."}
          </p>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- مسار API يعيد التوجيه إلى Google */}
          <a href="/api/admin/google/connect" className="btn-primary">
            {connected ? "إعادة ربط حساب Google" : "🔗 ربط حساب Google"}
          </a>
        </>
      )}
      {msg && <p className="mt-3 text-sm font-bold text-emerald-700">{msg}</p>}
    </div>
  );
}
