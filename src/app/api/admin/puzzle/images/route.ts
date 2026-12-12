import { sql } from "drizzle-orm";
import { ok, fail, readJson, requireAdmin, str, int } from "@/lib/api";
import { ensurePuzzleTables, rows } from "@/lib/puzzle-server";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { res } = await requireAdmin();
  if (res) return res;
  await ensurePuzzleTables();
  const b = await readJson(req);
  const url = str(b?.url, 1000);
  const title = str(b?.title, 100) || "صورة من مدرستنا";
  if (!/^https:\/\//.test(url)) return fail("رابط الصورة غير صالح");
  await rows(sql`insert into puzzle_images (title, url) values (${title}, ${url})`);
  return ok({ ok: true }, 201);
}

export async function DELETE(req: Request) {
  const { res } = await requireAdmin();
  if (res) return res;
  await ensurePuzzleTables();
  await rows(sql`delete from puzzle_images where id = ${int(new URL(req.url).searchParams.get("id"))}`);
  return ok({ ok: true });
}
