import { getDb, schema } from "@/db";
import { ok, fail, readJson, requireAdmin, str, dateOrNull } from "@/lib/api";
import { randomCode } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** إصدار شهادة جديدة أو مجموعة شهادات (أسماء متعددة سطراً بسطر) */
export async function POST(req: Request) {
  const { res: unauthorized } = await requireAdmin();
  if (unauthorized) return unauthorized;
  const body = await readJson(req);
  if (!body) return fail("بيانات غير صالحة");

  const names = str(body.recipientNames, 20000)
    .split(/\r?\n/)
    .map((n) => n.trim())
    .filter(Boolean)
    .slice(0, 200);
  if (!names.length) return fail("أدخل اسم المكرَّم");

  const year = new Date().getFullYear();
  const issuedAt = dateOrNull(body.issuedAt) ?? new Date().toISOString().slice(0, 10);
  const rows = names.map((recipientName) => ({
    serial: `MNS-${year}-${randomCode(6)}`,
    recipientName,
    recipientRole: str(body.recipientRole, 100) || "الطالب",
    title: str(body.title, 200) || "شهادة شكر وتقدير",
    reason: str(body.reason, 2000),
    template: ["royal", "emerald", "gold"].includes(str(body.template)) ? str(body.template) : "royal",
    issuedAt,
  }));
  const inserted = await getDb().insert(schema.certificates).values(rows).returning();
  return ok(inserted, 201);
}
