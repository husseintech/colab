import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { SECTIONS } from "@/lib/site";
import ReportsManager from "@/components/admin/ReportsManager";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "تقارير الأنشطة" };

export default async function ReportsPage() {
  const a = schema.activities;
  const rows = await getDb()
    .select({ id: a.id, title: a.title, section: a.section, activityDate: a.activityDate, published: a.published, images: a.imageUrls, videos: a.videoUrls })
    .from(a)
    .orderBy(desc(a.activityDate), desc(a.id));
  const items = rows.map((r) => ({
    id: r.id,
    title: r.title,
    section: r.section,
    date: r.activityDate,
    published: r.published,
    images: r.images.length,
    videos: r.videos.length,
  }));
  return <ReportsManager items={items} sections={SECTIONS.map((s) => ({ key: s.key, title: `${s.num}. ${s.title}`, icon: s.icon }))} />;
}
