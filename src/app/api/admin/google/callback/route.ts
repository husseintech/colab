import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getAdmin } from "@/lib/auth";
import { exchangeCode, originOf } from "@/lib/google-drive";

export const dynamic = "force-dynamic";

/** عودة Google بعد موافقة المسؤول: يحفظ رمز الربط ويعيد إلى صفحة الإعدادات */
export async function GET(req: Request) {
  const origin = originOf(req);
  const back = (q: string) => NextResponse.redirect(`${origin}/admin/settings?google=${q}`);
  if (!(await getAdmin())) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  const url = new URL(req.url);
  const jar = await cookies();
  const state = jar.get("g_state")?.value;
  jar.delete({ name: "g_state", path: "/api/admin/google" });
  const code = url.searchParams.get("code");
  if (url.searchParams.get("error") || !code || !state || state !== url.searchParams.get("state")) return back("denied");
  try {
    await exchangeCode(code, origin);
    return back("ok");
  } catch (e) {
    console.error("فشل ربط Google", e);
    return back("error");
  }
}
