import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAdmin } from "@/lib/auth";
import { getActivitiesForPrint, getDocuments } from "@/lib/queries";
import { qrSvg, siteOrigin } from "@/lib/print";
import ActivitySheet from "@/components/print/ActivitySheet";
import PrintToolbar from "@/components/print/PrintToolbar";
import { reportNo } from "@/components/print/theme";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "تقارير الأنشطة", robots: { index: false } };

type Props = { searchParams: Promise<{ ids?: string; section?: string; images?: string }> };

/** طباعة تقارير عدة أنشطة دفعة واحدة (كل تقرير في صفحة) — للإدارة */
export default async function BulkReports({ searchParams }: Props) {
  if (!(await getAdmin())) redirect("/admin/login");
  const sp = await searchParams;
  const ids = (sp.ids ?? "").split(",").map((x) => parseInt(x, 10)).filter(Number.isFinite);
  const maxImages = Math.min(6, Math.max(0, parseInt(sp.images ?? "4", 10) || 0));
  let acts = await getActivitiesForPrint(ids);
  if (sp.section) acts = acts.filter((a) => a.section === sp.section);
  const [origin, docs] = await Promise.all([siteOrigin(), getDocuments()]);
  const sheets = await Promise.all(
    acts.map(async (a) => {
      const url = `${origin}/activities/${a.id}`;
      return { a, url, qr: await qrSvg(url), docs: docs.filter((d) => d.activityId === a.id) };
    }),
  );

  return (
    <div className="print-root">
      <PrintToolbar title={`تقارير الأنشطة (${acts.length.toLocaleString("ar-EG")} تقرير)`} back="/admin/reports" />
      {sheets.length ? (
        sheets.map((s) => (
          <ActivitySheet key={s.a.id} a={s.a} qr={s.qr} url={s.url} maxImages={maxImages} docs={s.docs} pageLabel={reportNo(s.a.id, s.a.activityDate)} />
        ))
      ) : (
        <p className="mx-auto max-w-md rounded-xl bg-white p-8 text-center">لا توجد أنشطة منشورة للطباعة.</p>
      )}
    </div>
  );
}
