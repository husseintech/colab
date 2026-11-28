import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { ok, fail } from "@/lib/api";

export const dynamic = "force-dynamic";

/** متابعة حالة رسالة الشورى برمز المتابعة (دون كشف أي بيانات أخرى) */
export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code")?.trim().toUpperCase() ?? "";
  if (!/^[A-Z0-9]{8}$/.test(code)) return fail("رمز المتابعة غير صالح");
  const [row] = await getDb()
    .select({
      status: schema.shuraSubmissions.status,
      reply: schema.shuraSubmissions.counselorReply,
      kind: schema.shuraSubmissions.kind,
      createdAt: schema.shuraSubmissions.createdAt,
    })
    .from(schema.shuraSubmissions)
    .where(eq(schema.shuraSubmissions.trackingCode, code));
  return row ? ok(row) : fail("لم يتم العثور على رسالة بهذا الرمز", 404);
}
