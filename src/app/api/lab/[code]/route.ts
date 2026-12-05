import { and, eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getStudent } from "@/lib/auth";
import { ok, fail, readJson, str, int } from "@/lib/api";
import { findGroup, groupData, hiddenActivities } from "@/lib/lab/server";
import { ACTIVITY_MAP, simKeyMax } from "@/lib/lab/activities";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ code: string }> };

async function guard(params: Ctx["params"]) {
  const student = await getStudent();
  if (!student) return { res: fail("سجّل دخول الطالب أولاً", 401) } as const;
  const { group, member } = await findGroup((await params).code, student.id);
  if (!group) return { res: fail("الغرفة غير موجودة", 404) } as const;
  if (!member) return { res: fail("انضم إلى الغرفة برمزها أولاً", 403) } as const;
  return { student, group } as const;
}

export async function GET(_req: Request, { params }: Ctx) {
  const g = await guard(params);
  if ("res" in g) return g.res;
  return ok({ hidden: await hiddenActivities(), me: g.student.id, group: { code: g.group.code, name: g.group.name }, ...(await groupData(g.group.id)) });
}

/** { activity, type: "task", index, choice } | { activity, type: "sim", key, value } | { activity, type: "report", text } */
export async function POST(req: Request, { params }: Ctx) {
  const g = await guard(params);
  if ("res" in g) return g.res;
  const b = await readJson(req);
  const a = ACTIVITY_MAP.get(str(b?.activity, 12));
  if (!a) return fail("نشاط غير معروف", 404);
  if ((await hiddenActivities()).includes(a.id)) return fail("هذا النشاط غير متاح حالياً", 404);
  const db = getDb();
  const e = schema.labEntries;
  const base = { groupId: g.group.id, activity: a.id, studentId: g.student.id };

  if (b?.type === "task") {
    const i = int(b.index, -1);
    const task = a.tasks[i];
    if (!task) return fail("خطوة غير صالحة");
    if (a.kind !== "sort" && i > 0) {
      const prev = await db.select({ id: e.id }).from(e).where(and(eq(e.groupId, g.group.id), eq(e.activity, a.id), eq(e.key, `t:${i - 1}`))).limit(1);
      if (!prev.length) return fail("أكملوا الخطوة السابقة أولاً", 409);
    }
    if (int(b.choice, -1) !== task.answer) return ok({ correct: false });
    await db.insert(e).values({ ...base, key: `t:${i}`, value: String(task.answer) }).onConflictDoNothing();
    return ok({ correct: true });
  }

  let key: string;
  let value: string;
  if (b?.type === "sim") {
    key = str(b.key, 12);
    const max = simKeyMax(a.sim, key);
    const v = int(b.value, -1);
    if (max === null || v < 0 || v > max) return fail("قيمة غير صالحة");
    value = String(v);
  } else if (b?.type === "report") {
    key = `r:${g.student.id}`;
    value = str(b.text, 1000);
    if (value.length < 3) return fail("اكتب ملاحظتك أولاً");
  } else return fail("طلب غير صالح");

  await db
    .insert(e)
    .values({ ...base, key, value })
    .onConflictDoUpdate({ target: [e.groupId, e.activity, e.key], set: { value, studentId: g.student.id, updatedAt: sql`now()` } });
  return ok({ ok: true });
}
