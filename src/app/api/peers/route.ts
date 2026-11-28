import { getDb, schema } from "@/db";
import { ok, fail, readJson, str } from "@/lib/api";

export const dynamic = "force-dynamic";

/** تسجيل طالب متميز في مبادرة «أقران العطاء» */
export async function POST(req: Request) {
  const body = await readJson(req);
  const fullName = str(body?.fullName, 120);
  const grade = str(body?.grade, 50);
  const subject = str(body?.subject, 100);
  if (!fullName || !grade || !subject) return fail("الاسم والصف والمادة حقول مطلوبة");
  await getDb()
    .insert(schema.peerTutors)
    .values({ fullName, grade, subject, phone: str(body?.phone, 30), availability: str(body?.availability, 200) });
  return ok({ ok: true }, 201);
}
