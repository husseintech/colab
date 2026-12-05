import "server-only";
import { and, eq, like, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";

let ensured: Promise<void> | null = null;
/** ينشئ جداول المختبر عند أول استخدام (إضافة فقط — لا يمس أي بيانات قائمة) */
export function ensureLabTables() {
  if (!ensured) {
    ensured = (async () => {
      const db = getDb();
      await db.execute(sql`CREATE TABLE IF NOT EXISTS "lab_groups" (
        "id" serial PRIMARY KEY NOT NULL,
        "code" text NOT NULL UNIQUE,
        "name" text NOT NULL,
        "created_at" timestamp with time zone DEFAULT now() NOT NULL)`);
      await db.execute(sql`CREATE TABLE IF NOT EXISTS "lab_members" (
        "id" serial PRIMARY KEY NOT NULL,
        "group_id" integer NOT NULL REFERENCES "lab_groups"("id") ON DELETE cascade,
        "student_id" integer NOT NULL REFERENCES "students"("id") ON DELETE cascade,
        "joined_at" timestamp with time zone DEFAULT now() NOT NULL)`);
      await db.execute(sql`CREATE UNIQUE INDEX IF NOT EXISTS "lab_member_unique" ON "lab_members" ("group_id","student_id")`);
      await db.execute(sql`CREATE TABLE IF NOT EXISTS "lab_entries" (
        "id" serial PRIMARY KEY NOT NULL,
        "group_id" integer NOT NULL REFERENCES "lab_groups"("id") ON DELETE cascade,
        "activity" text NOT NULL,
        "key" text NOT NULL,
        "value" text NOT NULL,
        "student_id" integer NOT NULL REFERENCES "students"("id") ON DELETE cascade,
        "updated_at" timestamp with time zone DEFAULT now() NOT NULL)`);
      await db.execute(sql`CREATE UNIQUE INDEX IF NOT EXISTS "lab_entry_unique" ON "lab_entries" ("group_id","activity","key")`);
    })().catch((e) => {
      ensured = null;
      throw e;
    });
  }
  return ensured;
}

export async function findGroup(code: string, studentId: number) {
  await ensureLabTables();
  const db = getDb();
  const [group] = await db.select().from(schema.labGroups).where(eq(schema.labGroups.code, code.toUpperCase())).limit(1);
  if (!group) return { group: null, member: false };
  const [m] = await db
    .select({ id: schema.labMembers.id })
    .from(schema.labMembers)
    .where(and(eq(schema.labMembers.groupId, group.id), eq(schema.labMembers.studentId, studentId)))
    .limit(1);
  return { group, member: !!m };
}

export async function groupData(groupId: number) {
  const db = getDb();
  const { labMembers: m, labEntries: e, students: s } = schema;
  const [members, entries] = await Promise.all([
    db.select({ id: s.id, name: s.fullName, grade: s.grade }).from(m).innerJoin(s, eq(s.id, m.studentId)).where(eq(m.groupId, groupId)).orderBy(m.id),
    db.select({ activity: e.activity, key: e.key, value: e.value, by: e.studentId, at: e.updatedAt }).from(e).where(eq(e.groupId, groupId)).orderBy(e.updatedAt),
  ]);
  return { members, entries };
}

const HIDDEN = "lab_hidden:"; // صف مستقل لكل نشاط محذوف في جدول الإعدادات

/** الأنشطة التي حذفتها الإدارة من المختبر (يمكن استرجاعها، ولا يُمسح عمل الطلبة) */
export async function hiddenActivities(): Promise<string[]> {
  const rows = await getDb().select({ key: schema.settings.key }).from(schema.settings).where(like(schema.settings.key, `${HIDDEN}%`));
  return rows.map((r) => r.key.slice(HIDDEN.length));
}

export async function setActivityHidden(id: string, hidden: boolean) {
  const db = getDb();
  if (hidden) await db.insert(schema.settings).values({ key: HIDDEN + id, value: "1" }).onConflictDoNothing();
  else await db.delete(schema.settings).where(eq(schema.settings.key, HIDDEN + id));
}
