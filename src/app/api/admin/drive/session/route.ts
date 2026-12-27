import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { createUploadSession, isConnected, originOf } from "@/lib/google-drive";

export const dynamic = "force-dynamic";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const OTHER_TYPES = [
  "video/webm",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
];
const MB = 1024 * 1024;

/** يبدأ جلسة رفع ملف إلى Google Drive (للإدارة فقط). 409 = لم يُربط الحساب بعد */
export async function POST(req: Request) {
  if (!(await getAdmin())) return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  if (!(await isConnected())) return NextResponse.json({ error: "NOT_CONNECTED" }, { status: 409 });
  const b = (await req.json().catch(() => ({}))) as { name?: string; type?: string; size?: number };
  const name = String(b.name ?? "").replace(/[^\p{L}\p{N}._ -]+/gu, "_").slice(0, 120) || "file";
  const type = String(b.type ?? "");
  const size = Number(b.size ?? 0);
  const isImage = IMAGE_TYPES.includes(type);
  if (!isImage && !OTHER_TYPES.includes(type)) return NextResponse.json({ error: "نوع الملف غير مدعوم" }, { status: 400 });
  const max = isImage ? 60 : 300;
  if (!(size > 0) || size > max * MB) return NextResponse.json({ error: `حجم الملف يجب ألا يتجاوز ${max} ميغابايت` }, { status: 400 });
  try {
    const uploadUrl = await createUploadSession(name, type, size, originOf(req));
    return NextResponse.json({ uploadUrl });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
