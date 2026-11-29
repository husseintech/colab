import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getDocuments } from "@/lib/queries";
import DocumentsManager from "@/components/admin/DocumentsManager";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "الملفات الخارجية" };

export default async function DocumentsPage({ searchParams }: { searchParams: Promise<{ activity?: string }> }) {
  const { activity } = await searchParams;
  const [docs, acts] = await Promise.all([
    getDocuments(),
    getDb()
      .select({ id: schema.activities.id, title: schema.activities.title })
      .from(schema.activities)
      .orderBy(desc(schema.activities.activityDate), desc(schema.activities.id)),
  ]);
  return (
    <DocumentsManager
      initial={docs.map((d) => ({ ...d, createdAt: d.createdAt.toISOString() }))}
      activities={acts}
      focusActivity={activity ? parseInt(activity, 10) || null : null}
    />
  );
}
