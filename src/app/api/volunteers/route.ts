import { getDb, schema } from "@/db";
import { ok, fail, readJson, str } from "@/lib/api";

export const dynamic = "force-dynamic";

/** طلب الانضمام إلى فريق المنصور التطوعي */
export async function POST(req: Request) {
  const body = await readJson(req);
  const fullName = str(body?.fullName, 120);
  const grade = str(body?.grade, 50);
  if (!fullName || !grade) return fail("الاسم والصف حقول مطلوبة");
  await getDb()
    .insert(schema.volunteers)
    .values({ fullName, grade, skills: str(body?.skills, 300), phone: str(body?.phone, 30) });
  return ok({ ok: true }, 201);
}
