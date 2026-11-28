import { ADMIN_COOKIE, clearCookie } from "@/lib/auth";
import { ok } from "@/lib/api";

export async function POST() {
  await clearCookie(ADMIN_COOKIE);
  return ok({ ok: true });
}
