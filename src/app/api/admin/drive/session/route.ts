import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { createUploadSession, isConnected, originOf } from "@/lib/google-drive";

export const dynamic = "force-dynamic";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX = 60 * 1024 * 1024;

/** يبدأ جلسة رفع صورة إلى Google Drive (للإدارة فقط). 409 = لم يُربط الحساب بعد */
export async function POST(req: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  if (!(await isConnected())) return NextResponse.json({ error: "NOT_CONNECTED" }, { status: 409 });
  const b = (await req.json().catch(() => ({}))) as { name?: string; type?: string; size?: number };
  const name = String(b.name ?? "").replace(/[^\p{L}\p{N}._ -]+/gu, "_").slice(0, 120) || "image";
  const type = String(b.type ?? "");
  const size = Number(b.size ?? 0);
  if (!IMAGE_TYPES.includes(type)) return NextResponse.json({ error: "نوع الملف غير مدعوم (صور فقط)" }, { status: 400 });
  if (!(size > 0) || size > MAX) return NextResponse.json({ error: "حجم الصورة يجب ألا يتجاوز 60 ميغابايت" }, { status: 400 });
  try {
    const uploadUrl = await createUploadSession(name, type, size, originOf(req));
    return NextResponse.json({ uploadUrl });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
