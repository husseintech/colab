import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { SECTIONS } from "@/lib/site";
import QrGenerator from "@/components/admin/QrGenerator";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "مولد رموز QR" };

export default async function QrPage({ searchParams }: { searchParams: Promise<{ activity?: string }> }) {
  const { activity } = await searchParams;
  const acts = await getDb()
    .select({ id: schema.activities.id, title: schema.activities.title, section: schema.activities.section })
    .from(schema.activities)
    .orderBy(desc(schema.activities.id));

  const items = [
    { key: "home", group: "عام", title: "الصفحة الرئيسية للمبادرة", path: "/", icon: "🏠" },
    { key: "portfolio", group: "عام", title: "سجل الإنجاز الإلكتروني", path: "/portfolio", icon: "📂" },
    { key: "games", group: "عام", title: "مركز الألعاب التعليمية", path: "/games", icon: "🎮" },
    ...SECTIONS.map((s) => ({ key: `s-${s.key}`, group: "الأقسام", title: `${s.num}. ${s.title}`, path: `/portfolio/${s.key}`, icon: s.icon })),
    ...acts.map((a) => ({
      key: `a-${a.id}`,
      group: "الأنشطة",
      title: a.title,
      path: `/activities/${a.id}`,
      icon: SECTIONS.find((s) => s.key === a.section)?.icon ?? "📌",
    })),
  ];
  const preselect = activity ? [`a-${activity}`] : [];
  return <QrGenerator items={items} preselect={preselect} />;
}
