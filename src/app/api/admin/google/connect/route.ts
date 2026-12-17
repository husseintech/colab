import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAdmin } from "@/lib/auth";
import { authUrl, googleConfigured, originOf } from "@/lib/google-drive";

export const dynamic = "force-dynamic";

/** بدء ربط حساب Google (للإدارة فقط) */
export async function GET(req: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  if (!googleConfigured()) return NextResponse.json({ error: "لم تُضبط GOOGLE_CLIENT_ID وGOOGLE_CLIENT_SECRET في Vercel" }, { status: 400 });
  const state = crypto.randomUUID();
  (await cookies()).set("g_state", state, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/admin/google", maxAge: 600 });
  return NextResponse.redirect(authUrl(originOf(req), state));
}
