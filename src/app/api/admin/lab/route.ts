import { fail, ok, readJson, requireAdmin, str } from "@/lib/api";
import { ACTIVITY_MAP } from "@/lib/lab/activities";
import { setActivityHidden } from "@/lib/lab/server";

/** { id, hidden } — حذف نشاط من المختبر أو استرجاعه */
export async function POST(req: Request) {
  const { res } = await requireAdmin();
  if (res) return res;
  const b = await readJson(req);
  const id = str(b?.id, 12);
  if (!ACTIVITY_MAP.has(id) || typeof b?.hidden !== "boolean") return fail("طلب غير صالح");
  await setActivityHidden(id, b.hidden);
  return ok({ ok: true });
}
