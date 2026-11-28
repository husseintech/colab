import { STUDENT_COOKIE, clearCookie } from "@/lib/auth";
import { ok } from "@/lib/api";

export async function POST() {
  await clearCookie(STUDENT_COOKIE);
  return ok({ ok: true });
}
