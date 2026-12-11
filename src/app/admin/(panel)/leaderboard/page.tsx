import type { Metadata } from "next";
import { count, countDistinct } from "drizzle-orm";
import { getDb, schema } from "@/db";
import LeaderboardManager from "@/components/admin/LeaderboardManager";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "المتصدرون" };

export default async function LeaderboardAdminPage() {
  const g = schema.gameScores;
  const rows = await getDb()
    .select({ slug: g.gameSlug, scores: count(), students: countDistinct(g.studentId) })
    .from(g)
    .groupBy(g.gameSlug);
  return <LeaderboardManager stats={Object.fromEntries(rows.map((r) => [r.slug, { scores: r.scores, students: r.students }]))} />;
}
