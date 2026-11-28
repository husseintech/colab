import { and, eq, inArray } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getSettings, getSurveyResults } from "@/lib/queries";
import { ok, fail, readJson, str, int } from "@/lib/api";
import { RESPONDENT_TYPES } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function GET() {
  return ok(await getSurveyResults());
}

export async function POST(req: Request) {
  const settings = await getSettings();
  if (settings.survey_open !== "true") return fail("الاستفتاء مغلق حالياً", 403);
  const body = await readJson(req);
  if (!body) return fail("بيانات غير صالحة");
  const respondentType = str(body.respondentType, 20);
  if (!(respondentType in RESPONDENT_TYPES)) return fail("اختر فئة المشارك");
  const ids = Array.isArray(body.optionIds) ? [...new Set(body.optionIds.map((x) => int(x, -1)).filter((x) => x > 0))] : [];
  if (ids.length < 1 || ids.length > 3) return fail("اختر من أولوية واحدة إلى ثلاث أولويات");

  const db = getDb();
  const valid = await db
    .select({ id: schema.surveyOptions.id })
    .from(schema.surveyOptions)
    .where(and(inArray(schema.surveyOptions.id, ids), eq(schema.surveyOptions.active, true)));
  if (valid.length !== ids.length) return fail("خيارات غير صالحة");

  const [response] = await db
    .insert(schema.surveyResponses)
    .values({ respondentType, name: str(body.name, 120), notes: str(body.notes, 1500) })
    .returning({ id: schema.surveyResponses.id });
  await db.insert(schema.surveyVotes).values(ids.map((optionId) => ({ responseId: response.id, optionId })));
  return ok(await getSurveyResults(), 201);
}
