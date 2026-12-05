import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { ensureLabTables, groupData, hiddenActivities } from "@/lib/lab/server";
import { ACTIVITY_MAP, ALL_ACTIVITIES } from "@/lib/lab/activities";
import LabActivitiesManager from "@/components/admin/LabActivitiesManager";

export const metadata: Metadata = { title: "مختبر التكنولوجيا" };
export const dynamic = "force-dynamic";

export default async function AdminLabPage() {
  await ensureLabTables();
  const groups = await getDb().select().from(schema.labGroups).orderBy(desc(schema.labGroups.id)).limit(100);
  const data = await Promise.all(groups.map(async (g) => ({ g, ...(await groupData(g.id)) })));
  const hidden = await hiddenActivities();
  const shown = ALL_ACTIVITIES.filter((a) => !hidden.includes(a.id));
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-black text-royal-900">🔬 مختبر التكنولوجيا — عمل المجموعات</h1>
      <LabActivitiesManager hidden={hidden} />
      {!data.length && <p className="card p-6 text-slate-500">لم تُنشأ أي غرفة بعد.</p>}
      {data.map(({ g, members, entries }) => {
        const done = shown.filter((a) => entries.filter((e) => e.activity === a.id && e.key.startsWith("t:")).length >= a.tasks.length).length;
        const reports = entries.filter((e) => e.key.startsWith("r:"));
        return (
          <details key={g.id} className="card p-4">
            <summary className="cursor-pointer font-bold text-royal-900">{g.name} (<span dir="ltr">{g.code}</span>) • {members.length} طلاب • أنشطة مركبة: {done}/{shown.length} • تقارير: {reports.length}</summary>
            <p className="mt-3 text-sm text-slate-600">{members.map((m) => `${m.name} (${m.grade})`).join("، ")}</p>
            <ul className="mt-3 space-y-2">
              {reports.map((r) => (
                <li key={`${r.activity}${r.key}`} className="rounded-xl bg-slate-50 p-3 text-sm">
                  <b>{ACTIVITY_MAP.get(r.activity)?.title}</b> — {members.find((m) => m.id === r.by)?.name}: <span className="whitespace-pre-wrap">{r.value}</span>
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </div>
  );
}
