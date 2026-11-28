import { getDb, schema } from "@/db";
import { ok, fail, readJson, str } from "@/lib/api";
import { randomCode } from "@/lib/utils";
import { SHURA_KINDS } from "@/lib/site";

export const dynamic = "force-dynamic";

/** إرسال رسالة سرية إلى منبر الشورى — يُعاد رمز متابعة للطالب */
export async function POST(req: Request) {
  const body = await readJson(req);
  const content = str(body?.content, 3000);
  const kind = str(body?.kind, 20);
  if (content.length < 10) return fail("اكتب رسالتك بوضوح (10 أحرف على الأقل)");
  if (!(kind in SHURA_KINDS)) return fail("اختر نوع الرسالة");
  const isAnonymous = body?.isAnonymous !== false;
  const trackingCode = randomCode(8);
  await getDb()
    .insert(schema.shuraSubmissions)
    .values({
      kind,
      content,
      isAnonymous,
      name: isAnonymous ? "" : str(body?.name, 120),
      grade: str(body?.grade, 50),
      trackingCode,
    });
  return ok({ trackingCode }, 201);
}
