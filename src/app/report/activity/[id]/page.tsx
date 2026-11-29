import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getActivity, getActivityDocuments } from "@/lib/queries";
import { getAdmin } from "@/lib/auth";
import { qrSvg, siteOrigin } from "@/lib/print";
import ActivitySheet from "@/components/print/ActivitySheet";
import PrintToolbar from "@/components/print/PrintToolbar";
import { reportNo } from "@/components/print/theme";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ images?: string; embed?: string }> };

async function load(params: Props["params"]) {
  const id = parseInt((await params).id, 10);
  if (!Number.isFinite(id)) return null;
  const a = await getActivity(id);
  if (!a) return null;
  if (!a.published && !(await getAdmin())) return null;
  return a;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await load(params);
  return { title: a ? `تقرير: ${a.title}` : "تقرير غير موجود", robots: { index: false } };
}

export default async function ActivityReport({ params, searchParams }: Props) {
  const a = await load(params);
  if (!a) notFound();
  const { images, embed } = await searchParams;
  const maxImages = Math.min(6, Math.max(0, parseInt(images ?? "4", 10) || 0));
  const admin = await getAdmin();
  const [origin, docs] = await Promise.all([siteOrigin(), getActivityDocuments(a.id, !admin)]);
  const url = `${origin}/activities/${a.id}`;
  const qr = await qrSvg(url);

  return (
    <div className={embed ? "print-root print-embed" : "print-root"}>
      {!embed && <PrintToolbar title={`تقرير النشاط: ${a.title}`} back={`/gallery/${a.id}`} />}
      <ActivitySheet a={a} qr={qr} url={url} maxImages={maxImages} docs={docs} pageLabel={reportNo(a.id, a.activityDate)} />
    </div>
  );
}
