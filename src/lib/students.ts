import "server-only";
import { getDb, schema } from "@/db";
import { hashPassword } from "./auth";
import { GRADES } from "./site";
import { normUsername } from "./normalize";

export type StudentInput = { username: string; fullName: string; grade: string; password: string };

/** يدرج الطلبة ويتجاهل المكرر. يرجع عدد المُنشأ والمتجاهل */
export async function insertStudents(input: StudentInput[]) {
  if (!input.length) return { created: 0, skipped: 0 };
  const values = await Promise.all(
    input.map(async (r) => ({
      username: normUsername(r.username),
      fullName: r.fullName,
      grade: r.grade,
      passwordHash: await hashPassword(r.password),
    })),
  );
  const created = await getDb()
    .insert(schema.students)
    .values(values)
    .onConflictDoNothing({ target: schema.students.username })
    .returning({ id: schema.students.id });
  return { created: created.length, skipped: values.length - created.length };
}

/** يطبّع اسم الصف: يقبل «الصف الرابع» أو «4» أو «رابع» */
export function normalizeGrade(raw: string): string {
  const t = raw.replace(/^الصف\s*/, "").trim();
  if (!t) return "";
  if (GRADES.includes(t)) return t;
  const n = parseInt(t.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))), 10);
  if (n >= 1 && n <= GRADES.length) return GRADES[n - 1];
  const hit = GRADES.find((g) => g.replace(/^ال/, "") === t.replace(/^ال/, ""));
  return hit ?? "";
}
