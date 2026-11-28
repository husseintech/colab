import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import PageHero from "@/components/PageHero";
import { formatDate } from "@/lib/utils";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "التحقق من شهادة" };

export default async function VerifyPage({ searchParams }: { searchParams: Promise<{ serial?: string }> }) {
  const serial = ((await searchParams).serial ?? "").trim().toUpperCase().slice(0, 40);
  const cert = serial
    ? (await getDb().select().from(schema.certificates).where(eq(schema.certificates.serial, serial)))[0]
    : undefined;

  return (
    <>
      <PageHero icon="📜" title="التحقق من شهادة" subtitle="أدخل الرقم التسلسلي المطبوع على الشهادة للتأكد من صحتها." crumbs={[{ href: "/verify", label: "التحقق" }]} />
      <div className="mx-auto max-w-2xl px-4 py-10">
        <form className="card flex gap-2 p-5">
          <input name="serial" defaultValue={serial} className="input font-mono" dir="ltr" placeholder="MNS-2026-XXXXXX" />
          <button className="btn-primary shrink-0">تحقق</button>
        </form>
        {serial && (
          <div className="mt-6">
            {cert ? (
              <div className="card animate-pop p-6 ring-2 ring-emerald-300">
                <div className="flex items-center gap-3 text-emerald-700">
                  <span className="text-4xl">✅</span>
                  <span className="font-display text-xl font-extrabold">شهادة صحيحة وموثقة</span>
                </div>
                <dl className="mt-5 grid grid-cols-3 gap-y-3 text-sm">
                  <dt className="text-slate-500">المكرَّم</dt>
                  <dd className="col-span-2 font-bold">{cert.recipientName}</dd>
                  <dt className="text-slate-500">الصفة</dt>
                  <dd className="col-span-2">{cert.recipientRole}</dd>
                  <dt className="text-slate-500">الشهادة</dt>
                  <dd className="col-span-2">{cert.title}</dd>
                  <dt className="text-slate-500">تاريخ الإصدار</dt>
                  <dd className="col-span-2">{formatDate(cert.issuedAt)}</dd>
                  <dt className="text-slate-500">الجهة المصدرة</dt>
                  <dd className="col-span-2">{SITE.school}</dd>
                </dl>
              </div>
            ) : (
              <div className="card p-6 text-center text-rose-700 ring-2 ring-rose-200">
                <div className="text-4xl">⚠️</div>
                <p className="mt-2 font-bold">لم يتم العثور على شهادة بهذا الرقم.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
